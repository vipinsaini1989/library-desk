import type { Checkout } from '@/types'
import { useCheckoutStore } from './checkoutStore'

const checkout: Checkout = {
  id: 'C1',
  bookId: 'B1',
  studentId: 'S1',
  checkedOutAt: '2026-12-01',
  dueAt: '2026-12-16',
}

describe('checkoutStore', () => {
  beforeEach(() => {
    useCheckoutStore.setState({ checkouts: [] })
  })

  it('adds a checkout', () => {
    useCheckoutStore.getState().addCheckout(checkout)
    expect(useCheckoutStore.getState().checkouts).toEqual([checkout])
  })

  it('marks a checkout as returned', () => {
    useCheckoutStore.getState().addCheckout(checkout)
    useCheckoutStore.getState().markReturned('C1', '2026-12-10')
    expect(useCheckoutStore.getState().checkouts[0].returnedAt).toBe('2026-12-10')
  })

  it('marks a fine as paid', () => {
    useCheckoutStore.getState().addCheckout(checkout)
    useCheckoutStore.getState().markFinePaid('C1')
    expect(useCheckoutStore.getState().checkouts[0].finePaid).toBe(true)
  })
})

describe('checkoutStore initial state', () => {
  it('starts with the seed checkouts', async () => {
    useCheckoutStore.persist.clearStorage()
    vi.resetModules()
    const { useCheckoutStore: freshStore } = await import('./checkoutStore')
    expect(freshStore.getState().checkouts.length).toBe(13)
  })
})
