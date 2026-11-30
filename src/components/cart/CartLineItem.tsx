'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem, useCartStore } from '../../lib/cartStore';
import { formatINR } from '../../lib/formatters';

interface CartLineItemProps {
  item: CartItem;
}

export function CartLineItem({ item }: CartLineItemProps) {
  const { updateQuantity, removeItem, closeCart } = useCartStore();

  const formattedPrice = formatINR(item.priceCents);
  const formattedLineTotal = formatINR(item.priceCents * item.quantity);

  return (
    <div className="flex gap-3.5 py-4 border-b border-stone-200/60 dark:border-stone-800/80 group">
      {/* Product Thumbnail */}
      <Link
        href={`/products/${item.slug}`}
        onClick={closeCart}
        className="relative w-20 h-24 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shrink-0"
      >
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          sizes="80px"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Item Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${item.slug}`}
              onClick={closeCart}
              className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors line-clamp-1"
            >
              {item.title}
            </Link>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1 -mr-1 cursor-pointer"
              aria-label={`Remove ${item.title} from cart`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Color & Size Sub-info */}
          <div className="flex items-center gap-2 mt-1 text-xs text-stone-600 dark:text-stone-400 font-medium">
            {item.colorName && (
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/15 inline-block shrink-0"
                  style={{ backgroundColor: item.colorHex || '#ccc' }}
                />
                {item.colorName}
              </span>
            )}
            {item.colorName && item.size && <span>·</span>}
            {item.size && <span>Size: {item.size}</span>}
          </div>
        </div>

        {/* Quantity Controls & Line Total Price */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-300 dark:border-stone-800 p-0.5">
            <button
              type="button"
              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
              disabled={item.quantity <= 1}
              className="p-1 text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 disabled:opacity-30 transition-colors cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 text-center text-xs font-bold text-stone-900 dark:text-stone-100 font-mono">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="p-1 text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-right">
            <div className="text-sm font-bold font-mono text-stone-900 dark:text-stone-100">
              {formattedLineTotal}
            </div>
            {item.quantity > 1 && (
              <div className="text-[10px] text-stone-500 font-mono font-medium">
                {formattedPrice} each
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
