import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { buildSeedCheckouts } from '@/data/seed'
import { today } from '@/lib/dates'
import type { Checkout } from '@/types'

type CheckoutState = {
  checkouts: Checkout[]
  addCheckout: (checkout: Checkout) => void
  markReturned: (checkoutId: string, returnedAt: string) => void
}

// Checkouts are the only data the librarian changes, so they live in the
// store. They start from seed data and are saved to localStorage so they
// survive a page refresh.
export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      checkouts: buildSeedCheckouts(today()),
      addCheckout: (checkout) =>
        set((state) => ({ checkouts: [...state.checkouts, checkout] })),
      markReturned: (checkoutId, returnedAt) =>
        set((state) => ({
          checkouts: state.checkouts.map((checkout) =>
            checkout.id === checkoutId ? { ...checkout, returnedAt } : checkout,
          ),
        })),
    }),
    {
      name: 'library-checkouts',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
