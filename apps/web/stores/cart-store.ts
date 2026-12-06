"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  weightLabel: string;
  qty: number;
  maxStock: number;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  discount: number;
  drawerOpen: boolean;
  savedIds: string[];
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (productId: string, weightLabel: string, qty: number) => void;
  removeItem: (productId: string, weightLabel: string) => void;
  applyCoupon: (code: string, discount: number) => void;
  clearCoupon: () => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  toggleSaved: (productId: string) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,
      discount: 0,
      drawerOpen: false,
      savedIds: [],
      addItem: (newItem, qty = 1) =>
        set((state) => {
          const existingIdx = state.items.findIndex(
            (i) => i.productId === newItem.productId && i.weightLabel === newItem.weightLabel
          );
          if (existingIdx > -1) {
            const updated = [...state.items];
            const current = updated[existingIdx];
            updated[existingIdx] = {
              ...current,
              qty: Math.min(current.maxStock || 50, current.qty + qty),
            };
            return { items: updated };
          }
          return {
            items: [...state.items, { ...newItem, qty: Math.min(newItem.maxStock || 50, qty) }],
          };
        }),
      updateQty: (productId, weightLabel, qty) =>
        set((state) => {
          if (qty <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.productId === productId && i.weightLabel === weightLabel)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && i.weightLabel === weightLabel
                ? { ...i, qty: Math.min(i.maxStock || 50, qty) }
                : i
            ),
          };
        }),
      removeItem: (productId, weightLabel) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.weightLabel === weightLabel)
          ),
        })),
      applyCoupon: (couponCode, discount) => set({ couponCode, discount }),
      clearCoupon: () => set({ couponCode: null, discount: 0 }),
      clearCart: () => set({ items: [], couponCode: null, discount: 0 }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      toggleDrawer: () => set((state) => ({ drawerOpen: !state.drawerOpen })),
      toggleSaved: (productId) =>
        set((state) => ({
          savedIds: state.savedIds.includes(productId)
            ? state.savedIds.filter((id) => id !== productId)
            : [...state.savedIds, productId],
        })),
    }),
    {
      name: "tasteiy-cart",
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        discount: state.discount,
        savedIds: state.savedIds,
      }),
    }
  )
);
