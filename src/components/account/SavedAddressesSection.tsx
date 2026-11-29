'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import type { CustomerAddressRecord } from '@/lib/marketplaceStore';

export function SavedAddressesSection({ defaultName }: { defaultName: string }) {
  const [addresses, setAddresses] = useState<CustomerAddressRecord[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    fullName: defaultName,
    phone: '+91 ',
    addressLine1: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '',
    isDefault: true,
  });

  const loadAddresses = useCallback(async () => {
    const res = await fetch('/api/account/addresses');
    const data = await res.json();
    if (data.success) setAddresses(data.addresses || []);
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setAdding(false);
      setForm({ ...form, addressLine1: '', landmark: '', postalCode: '' });
      await loadAddresses();
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadAddresses();
  };

  return (
    <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-sm space-y-5">
      <div className="flex items-center justify-between pb-4 border-b border-stone-200/80 dark:border-stone-800/80">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-stone-500" />
          <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
            Saved Delivery Addresses ({addresses.length})
          </h3>
        </div>
        <button
          onClick={() => setAdding(!adding)}
          className="px-3.5 py-1.5 rounded-full bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs font-semibold inline-flex items-center gap-1 hover:border-[var(--wg-accent-sage)]"
        >
          <Plus className="w-3.5 h-3.5" /> Add New Address
        </button>
      </div>

      {adding && (
        <form onSubmit={handleSave} className="p-4 rounded-2xl bg-[var(--wg-bg-subtle)] space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]"
            />
            <input
              type="text"
              required
              placeholder="Phone (+91...)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]"
            />
          </div>
          <input
            type="text"
            required
            placeholder="Flat / House No., Building, Street"
            value={form.addressLine1}
            onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]"
          />
          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]"
            />
            <input
              type="text"
              required
              placeholder="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)]"
            />
            <input
              type="text"
              required
              placeholder="Pincode (6 digits)"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              className="px-3 py-2 rounded-xl bg-[var(--wg-bg-surface)] border border-[var(--wg-border-subtle)] font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="px-4 py-1.5 rounded-full text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-full bg-[var(--wg-accent-sage)] text-white text-xs font-semibold"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.length === 0 ? (
          <p className="text-xs text-stone-500">
            No custom saved addresses yet. Add your Indian delivery address above.
          </p>
        ) : (
          addresses.map((addr) => (
            <div
              key={addr.id}
              className="p-4 rounded-xl bg-[var(--wg-bg-subtle)] border border-[var(--wg-border-subtle)] text-xs space-y-1 flex justify-between items-start"
            >
              <div>
                <div className="flex items-center gap-2">
                  <strong className="text-stone-900 dark:text-stone-100">{addr.fullName}</strong>
                  {addr.isDefault && (
                    <span className="text-[9px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-stone-600 dark:text-stone-300">{addr.addressLine1}</p>
                <p className="text-stone-600 dark:text-stone-300">
                  {addr.city}, {addr.state} - {addr.postalCode}
                </p>
                <p className="text-stone-500 pt-0.5">Phone: {addr.phone}</p>
              </div>
              <button
                onClick={() => handleDelete(addr.id)}
                className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
