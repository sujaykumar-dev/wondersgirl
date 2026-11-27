import { redis, getCache, setCache } from './redis';
import { initialProducts } from '../db/seed';

export interface ReservationItem {
  variantId: string;
  variantSku: string;
  quantity: number;
}

export interface ReservationResult {
  success: boolean;
  reservationId?: string;
  expiresAt?: string;
  error?: string;
  unavailableVariantId?: string;
  availableStock?: number;
}

const RESERVATION_TTL_SECONDS = 900; // 15 minutes

// In-memory fallback tracking when Redis is offline
const memoryStockMap = new Map<string, number>();
const memoryReservations = new Map<string, { items: ReservationItem[]; expiresAt: number }>();

/**
 * Initialize stock counters from seed data if not present
 */
export async function initializeStockCounters() {
  for (const product of initialProducts) {
    for (const variant of product.variants) {
      const stockKey = `wg:stock:${variant.id}`;
      if (redis) {
        try {
          const exists = await redis.exists(stockKey);
          if (!exists) {
            await redis.set(stockKey, variant.quantityAvailable);
          }
        } catch {
          // Fall back to memory
          if (!memoryStockMap.has(variant.id)) {
            memoryStockMap.set(variant.id, variant.quantityAvailable);
          }
        }
      } else {
        if (!memoryStockMap.has(variant.id)) {
          memoryStockMap.set(variant.id, variant.quantityAvailable);
        }
      }
    }
  }
}

/**
 * Atomic Redis Lua Inventory Reservation
 * Locks requested quantities for 15 minutes in a single atomic transaction.
 */
export async function reserveInventory(items: ReservationItem[]): Promise<ReservationResult> {
  await initializeStockCounters();

  const reservationId = `res_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const expiresAt = new Date(Date.now() + RESERVATION_TTL_SECONDS * 1000).toISOString();

  // 1. Try Redis Atomic Lua Script
  if (redis) {
    try {
      const luaScript = `
        -- Check all inventory levels first
        for i = 1, #KEYS do
          local currentStock = tonumber(redis.call('get', KEYS[i]) or "0")
          local reqQty = tonumber(ARGV[i])
          if currentStock < reqQty then
            return {0, KEYS[i], currentStock}
          end
        end

        -- If all available, decrement atomically
        for i = 1, #KEYS do
          local reqQty = tonumber(ARGV[i])
          redis.call('decrby', KEYS[i], reqQty)
        end

        -- Save reservation metadata with 15-minute TTL
        local resKey = ARGV[#KEYS + 1]
        local resData = ARGV[#KEYS + 2]
        local ttl = tonumber(ARGV[#KEYS + 3])
        redis.call('setex', resKey, ttl, resData)

        return {1, "OK"}
      `;

      const keys = items.map((i) => `wg:stock:${i.variantId}`);
      const args = [
        ...items.map((i) => i.quantity.toString()),
        `wg:res:${reservationId}`,
        JSON.stringify({ reservationId, items, expiresAt }),
        RESERVATION_TTL_SECONDS.toString(),
      ];

      const result = (await redis.eval(luaScript, keys.length, ...keys, ...args)) as [
        number,
        string,
        number?
      ];

      if (result[0] === 1) {
        return {
          success: true,
          reservationId,
          expiresAt,
        };
      } else {
        const failedKey = result[1] || '';
        const variantId = failedKey.replace('wg:stock:', '');
        const availableStock = result[2] || 0;
        return {
          success: false,
          error: `Insufficient harvest stock for variant ${variantId}. Available: ${availableStock}`,
          unavailableVariantId: variantId,
          availableStock,
        };
      }
    } catch (redisError) {
      console.warn('[Redis Reservation Warning, falling back to memory]', redisError);
    }
  }

  // 2. Resilient In-Memory Fallback
  for (const item of items) {
    const currentStock = memoryStockMap.get(item.variantId) ?? 10;
    if (currentStock < item.quantity) {
      return {
        success: false,
        error: `Insufficient harvest stock for variant ${item.variantSku}. Available: ${currentStock}`,
        unavailableVariantId: item.variantId,
        availableStock: currentStock,
      };
    }
  }

  // Decrement memory stock
  for (const item of items) {
    const currentStock = memoryStockMap.get(item.variantId) ?? 10;
    memoryStockMap.set(item.variantId, currentStock - item.quantity);
  }

  memoryReservations.set(reservationId, {
    items,
    expiresAt: Date.now() + RESERVATION_TTL_SECONDS * 1000,
  });

  return {
    success: true,
    reservationId,
    expiresAt,
  };
}

/**
 * Release reservation and return quantities to stock
 */
export async function releaseReservation(reservationId: string): Promise<boolean> {
  if (redis) {
    try {
      const resKey = `wg:res:${reservationId}`;
      const resRaw = await redis.get(resKey);
      if (resRaw) {
        const { items } = JSON.parse(resRaw) as { items: ReservationItem[] };
        for (const item of items) {
          await redis.incrby(`wg:stock:${item.variantId}`, item.quantity);
        }
        await redis.del(resKey);
        return true;
      }
    } catch (err) {
      console.warn('[Release Reservation Redis error]', err);
    }
  }

  const memoryRes = memoryReservations.get(reservationId);
  if (memoryRes) {
    for (const item of memoryRes.items) {
      const cur = memoryStockMap.get(item.variantId) || 0;
      memoryStockMap.set(item.variantId, cur + item.quantity);
    }
    memoryReservations.delete(reservationId);
    return true;
  }

  return false;
}

/**
 * Commit reservation permanently upon confirmed order
 */
export async function commitReservation(reservationId: string): Promise<boolean> {
  if (redis) {
    try {
      await redis.del(`wg:res:${reservationId}`);
      return true;
    } catch {
      // Ignore
    }
  }

  memoryReservations.delete(reservationId);
  return true;
}
