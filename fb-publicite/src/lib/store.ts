'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { useEffect, useState } from 'react';
import type { DesignElement } from '@/lib/pricing-engine';

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  colorId: string;
  sizes: Record<string, number>;
  qty: number;
  unit: number;
  setupFee: number;
  elements: DesignElement[];
  previews: { front?: string; back?: string };
  summary: string[];
  packId?: string;
  addedAt: number;
}

export interface SavedDesign {
  id: string;
  name: string;
  slug: string;
  colorId: string;
  elements: DesignElement[];
  preview?: string;
  updatedAt: number;
}

export interface Order {
  id: string;
  date: number;
  items: CartItem[];
  total: number;
  shipping: string;
  status: 'BAT envoyé' | 'En production' | 'Expédiée' | 'Livrée';
  reference?: string;
}

export interface ActiveLogo {
  src: string;
  ratio: number;
  name: string;
}

export interface Account {
  name: string;
  email: string;
  company?: string;
  pro: boolean;
  siret?: string;
}

interface State {
  cart: CartItem[];
  favorites: string[];
  designs: SavedDesign[];
  orders: Order[];
  activeLogo: ActiveLogo | null;
  account: Account | null;
  cartOpen: boolean;
  toast: { id: number; text: string } | null;
  addToCart: (item: Omit<CartItem, 'id' | 'addedAt'>) => string;
  updateItemSizes: (id: string, sizes: Record<string, number>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleFavorite: (slug: string) => void;
  saveDesign: (d: Omit<SavedDesign, 'id' | 'updatedAt'> & { id?: string }) => string;
  deleteDesign: (id: string) => void;
  placeOrder: (o: Omit<Order, 'id' | 'date' | 'status'>) => Order;
  setActiveLogo: (l: ActiveLogo | null) => void;
  setAccount: (a: Account | null) => void;
  setCartOpen: (v: boolean) => void;
  notify: (text: string) => void;
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Stockage tolérant : si le quota localStorage est atteint, on retire les aperçus les plus lourds. */
const safeStorage = createJSONStorage(() => ({
  getItem: (k: string) => localStorage.getItem(k),
  removeItem: (k: string) => localStorage.removeItem(k),
  setItem: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      try {
        const parsed = JSON.parse(v);
        parsed.state.orders = (parsed.state.orders ?? []).map((o: Order) => ({
          ...o,
          items: o.items.map((i) => ({ ...i, previews: {} })),
        }));
        localStorage.setItem(k, JSON.stringify(parsed));
      } catch {
        /* quota toujours dépassé : on ignore, l'état reste en mémoire */
      }
    }
  },
}));

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      cart: [],
      favorites: [],
      designs: [],
      orders: [],
      activeLogo: null,
      account: null,
      cartOpen: false,
      toast: null,
      addToCart: (item) => {
        const id = uid('item');
        set((s) => ({ cart: [...s.cart, { ...item, id, addedAt: Date.now() }] }));
        return id;
      },
      updateItemSizes: (id, sizes) =>
        set((s) => ({
          cart: s.cart.map((c) =>
            c.id === id ? { ...c, sizes, qty: Object.values(sizes).reduce((a, b) => a + (b || 0), 0) } : c,
          ),
        })),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((c) => c.id !== id) })),
      clearCart: () => set({ cart: [] }),
      toggleFavorite: (slug) =>
        set((s) => ({
          favorites: s.favorites.includes(slug) ? s.favorites.filter((f) => f !== slug) : [...s.favorites, slug],
        })),
      saveDesign: (d) => {
        const id = d.id ?? uid('design');
        set((s) => {
          const others = s.designs.filter((x) => x.id !== id);
          return { designs: [{ ...d, id, updatedAt: Date.now() }, ...others].slice(0, 24) };
        });
        return id;
      },
      deleteDesign: (id) => set((s) => ({ designs: s.designs.filter((d) => d.id !== id) })),
      placeOrder: (o) => {
        const order: Order = { ...o, id: `FBP-${(10000 + get().orders.length * 7 + Math.floor(Math.random() * 6)).toString()}`, date: Date.now(), status: 'BAT envoyé' };
        set((s) => ({ orders: [order, ...s.orders] }));
        return order;
      },
      setActiveLogo: (l) => set({ activeLogo: l }),
      setAccount: (a) => set({ account: a }),
      setCartOpen: (v) => set({ cartOpen: v }),
      notify: (text) => set({ toast: { id: Date.now(), text } }),
    }),
    {
      name: 'fbp-demo-v1',
      storage: safeStorage,
      partialize: (s) => ({
        cart: s.cart,
        favorites: s.favorites,
        designs: s.designs,
        orders: s.orders,
        activeLogo: s.activeLogo,
        account: s.account,
      }),
    },
  ),
);

/** Vrai une fois le composant monté côté navigateur (évite les écarts d'hydratation). */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
