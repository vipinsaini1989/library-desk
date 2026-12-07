import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { buildSeedCheckouts } from '@/data/seed'
import { today } from '@/lib/dates'
import type { Checkout } from '@/types'

type CheckoutState = {
  checkouts: Checkout[]
  addCheckout: (checkout: Checkout) => void
  markReturned: (checkoutId: string, returnedAt: string) => void
  markFinePaid: (checkoutId: string) => void
}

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
      markFinePaid: (checkoutId) =>
        set((state) => ({
          checkouts: state.checkouts.map((checkout) =>
            checkout.id === checkoutId ? { ...checkout, finePaid: true } : checkout,
          ),
        })),
    }),
    {
      name: 'library-checkouts',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
