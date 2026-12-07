import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type Checkout = {
  id: string
  bookId: string
  studentId: string
  checkedOutAt: string // ISO date
  dueAt: string // ISO date
  returnedAt?: string // ISO date
}

type CheckoutState = {
  checkouts: Checkout[]
  addCheckout: (checkout: Checkout) => void
  markReturned: (checkoutId: string, returnedAt: string) => void
}

// Checkouts are saved to localStorage so they survive a page refresh.
export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      checkouts: [],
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
