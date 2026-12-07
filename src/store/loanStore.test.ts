import { useLoanStore, type Loan } from './loanStore'

const loan: Loan = {
  id: 'L1',
  bookId: 'B1',
  studentId: 'S1',
  issuedAt: '2026-12-01',
  dueAt: '2026-12-16',
}

describe('loanStore', () => {
  beforeEach(() => {
    useLoanStore.setState({ loans: [] })
  })

  it('adds a loan', () => {
    useLoanStore.getState().addLoan(loan)
    expect(useLoanStore.getState().loans).toEqual([loan])
  })

  it('marks a loan as returned', () => {
    useLoanStore.getState().addLoan(loan)
    useLoanStore.getState().markReturned('L1', '2026-12-10')
    expect(useLoanStore.getState().loans[0].returnedAt).toBe('2026-12-10')
  })
})
