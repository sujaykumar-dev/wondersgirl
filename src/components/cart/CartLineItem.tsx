'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartItem, useCartStore } from '../../lib/cartStore';

interface CartLineItemProps {
  item: CartItem;
}

export function CartLineItem({ item }: CartLineItemProps) {
  const { updateQuantity, removeItem, closeCart } = useCartStore();

  const formattedPrice = `$${(item.priceCents / 100).toFixed(2)}`;
  const formattedLineTotal = `$${((item.priceCents * item.quantity) / 100).toFixed(2)}`;

  return (
    <div className="flex gap-3.5 py-4 border-b border-stone-200/60 dark:border-stone-800/80 group">
      {/* Product Thumbnail */}
      <Link
        href={`/products/${item.slug}`}
        onClick={closeCart}
        className="relative w-20 h-24 rounded-xl overflow-hidden bg-sand-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shrink-0"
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
              className="font-serif text-sm font-medium text-stone-900 dark:text-stone-100 hover:text-sage dark:hover:text-sage-light transition-colors line-clamp-1"
            >
              {item.title}
            </Link>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="text-stone-400 hover:text-clay dark:hover:text-clay-light transition-colors p-1 -mr-1"
              aria-label={`Remove ${item.title} from sanctuary bag`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Color & Size Specs */}
          <div className="flex items-center gap-2 mt-1 text-xs text-stone-500 dark:text-stone-400">
            {item.colorHex && (
              <span className="flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/10 inline-block shrink-0"
                  style={{ backgroundColor: item.colorHex }}
                />
                <span className="truncate max-w-[90px]">{item.colorName}</span>
              </span>
            )}
            {item.size && (
              <>
                <span>·</span>
                <span className="font-semibold text-stone-700 dark:text-stone-300 uppercase text-[11px]">
                  {item.size}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Quantity Stepper & Price Row */}
        <div className="flex items-center justify-between pt-2">
          {/* Stepper */}
          <div className="flex items-center rounded-lg bg-sand-100 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-0.5">
            <button
              type="button"
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-6 text-center text-xs font-semibold text-stone-900 dark:text-stone-100">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {/* Total for this item */}
          <div className="text-right">
            <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              {formattedLineTotal}
            </span>
            {item.quantity > 1 && (
              <span className="block text-[10px] text-stone-400">
                ({formattedPrice} each)
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
