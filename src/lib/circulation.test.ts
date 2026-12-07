import { getActiveCheckouts, getAvailableCopies } from './circulation'
import type { Book, Checkout } from '@/types'

const book: Book = {
  id: 'B1',
  title: 'Test Book',
  author: 'Someone',
  subject: 'Science',
  totalCopies: 3,
}

function checkout(id: string, bookId: string, returnedAt?: string): Checkout {
  return {
    id,
    bookId,
    studentId: 'S1',
    checkedOutAt: '2026-01-01',
    dueAt: '2026-01-16',
    returnedAt,
  }
}

describe('circulation', () => {
  const checkouts = [
    checkout('C1', 'B1'),
    checkout('C2', 'B1', '2026-01-10'), // returned
    checkout('C3', 'B2'), // another book
  ]

  it('lists only active checkouts of the book', () => {
    expect(getActiveCheckouts('B1', checkouts).map((c) => c.id)).toEqual(['C1'])
  })

  it('counts available copies', () => {
    expect(getAvailableCopies(book, checkouts)).toBe(2)
    expect(getAvailableCopies(book, [])).toBe(3)
  })
})
