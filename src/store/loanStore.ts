import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type Loan = {
  id: string
  bookId: string
  studentId: string
  issuedAt: string // ISO date
  dueAt: string // ISO date
  returnedAt?: string // ISO date
}

type LoanState = {
  loans: Loan[]
  addLoan: (loan: Loan) => void
  markReturned: (loanId: string, returnedAt: string) => void
}

// Loans are saved to localStorage so they survive a page refresh.
export const useLoanStore = create<LoanState>()(
  persist(
    (set) => ({
      loans: [],
      addLoan: (loan) => set((state) => ({ loans: [...state.loans, loan] })),
      markReturned: (loanId, returnedAt) =>
        set((state) => ({
          loans: state.loans.map((loan) =>
            loan.id === loanId ? { ...loan, returnedAt } : loan,
          ),
        })),
    }),
    {
      name: 'library-loans',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
