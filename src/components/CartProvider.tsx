'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  brand: string;
  priceCents: number;
  imageUrl: string;
  maxStock: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalCents: number;
  hydrated: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number, openBag?: boolean) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'cb_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, hydrated]);

  const addItem = (
    incoming: Omit<CartItem, 'quantity'>,
    qty = 1,
    openBag = true
  ) => {
    setItems((prev) => {
      const existing = prev.find((x) => x.productId === incoming.productId);
      if (existing) {
        const nextQty = Math.min(incoming.maxStock, existing.quantity + qty);
        return prev.map((x) =>
          x.productId === incoming.productId
            ? { ...x, quantity: nextQty, maxStock: incoming.maxStock }
            : x
        );
      }
      return [
        ...prev,
        {
          ...incoming,
          quantity: Math.min(incoming.maxStock, Math.max(1, qty)),
        },
      ];
    });

    if (openBag) {
      setDrawerOpen(true);
    }

    fetch('/api/telemetry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'add_to_bag',
        summary: `Instrumento agregado a la bolsa: ${incoming.name}`,
        metadata: { productId: incoming.productId, quantity: qty },
      }),
    }).catch(() => {});
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((x) => x.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((x) =>
        x.productId === productId
          ? { ...x, quantity: Math.min(x.maxStock, Math.floor(quantity)) }
          : x
      )
    );
  };

  const removeItem = (productId: number) => {
    setItems((prev) => prev.filter((x) => x.productId !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  let totalCount = 0;
  let subtotalCents = 0;
  for (const item of items) {
    totalCount += item.quantity;
    subtotalCents += item.priceCents * item.quantity;
  }

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotalCents,
        hydrated,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return ctx;
}
