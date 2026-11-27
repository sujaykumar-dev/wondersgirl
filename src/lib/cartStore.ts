'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CartItem {
  id: string; // Composite unique key: `${productId}:${variantId}`
  productId: string;
  slug: string;
  title: string;
  variantId: string;
  variantSku: string;
  colorName: string;
  colorHex: string;
  size: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
  terroirOrigin?: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, 'id' | 'quantity'> & { id?: string; quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getSubtotal: () => number; // Returns cents
  getItemCount: () => number;
}

const FREE_SHIPPING_THRESHOLD_CENTS = 50000; // $500.00

// Background sync to Redis session endpoint
async function syncCartToRedis(items: CartItem[]) {
  try {
    if (typeof window !== 'undefined') {
      fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      }).catch(() => {
        // Transparent failure resilience if offline
      });
    }
  } catch {
    // Non-blocking
  }
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      addItem: (newItem) => {
        const { items } = get();
        const itemId = newItem.id || `${newItem.productId}:${newItem.variantId}`;
        const addQty = newItem.quantity || 1;

        const existingIndex = items.findIndex((i) => i.id === itemId);
        let updatedItems: CartItem[];

        if (existingIndex > -1) {
          updatedItems = items.map((item, index) =>
            index === existingIndex
              ? { ...item, quantity: item.quantity + addQty }
              : item
          );
        } else {
          updatedItems = [
            ...items,
            {
              ...newItem,
              id: itemId,
              quantity: addQty,
            },
          ];
        }

        set({ items: updatedItems, isOpen: true });
        syncCartToRedis(updatedItems);
      },

      removeItem: (id: string) => {
        const updatedItems = get().items.filter((item) => item.id !== id);
        set({ items: updatedItems });
        syncCartToRedis(updatedItems);
      },

      updateQuantity: (id: string, quantity: number) => {
        if (quantity <= 0) {
          const updatedItems = get().items.filter((item) => item.id !== id);
          set({ items: updatedItems });
          syncCartToRedis(updatedItems);
        } else {
          const updatedItems = get().items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          );
          set({ items: updatedItems });
          syncCartToRedis(updatedItems);
        }
      },

      clearCart: () => {
        set({ items: [] });
        syncCartToRedis([]);
      },

      getSubtotal: () => {
        return get().items.reduce((total, item) => total + item.priceCents * item.quantity, 0);
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: 'wg-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
