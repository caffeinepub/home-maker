import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '@/backend';

interface CartStore {
  anonymousCart: CartItem[];
  addToAnonymousCart: (productId: bigint, quantity: bigint) => void;
  removeFromAnonymousCart: (productId: bigint) => void;
  updateAnonymousCart: (productId: bigint, quantity: bigint) => void;
  clearAnonymousCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      anonymousCart: [],

      addToAnonymousCart: (productId, quantity) =>
        set((state) => {
          const existingItem = state.anonymousCart.find((item) => item.productId === productId);

          if (existingItem) {
            return {
              anonymousCart: state.anonymousCart.map((item) =>
                item.productId === productId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }

          return {
            anonymousCart: [...state.anonymousCart, { productId, quantity }],
          };
        }),

      removeFromAnonymousCart: (productId) =>
        set((state) => ({
          anonymousCart: state.anonymousCart.filter((item) => item.productId !== productId),
        })),

      updateAnonymousCart: (productId, quantity) =>
        set((state) => ({
          anonymousCart: state.anonymousCart.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          ),
        })),

      clearAnonymousCart: () =>
        set(() => ({
          anonymousCart: [],
        })),
    }),
    {
      name: 'home-maker-cart',
      partialize: (state) => ({ anonymousCart: state.anonymousCart }),
    }
  )
);
