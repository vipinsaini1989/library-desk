import type { Book, Checkout } from '@/types'

// A checkout is active until the book comes back.
export function isActive(checkout: Checkout) {
  return !checkout.returnedAt
}

export function getActiveCheckouts(bookId: string, checkouts: Checkout[]) {
  return checkouts.filter(
    (checkout) => checkout.bookId === bookId && isActive(checkout),
  )
}

export function getAvailableCopies(book: Book, checkouts: Checkout[]) {
  return book.totalCopies - getActiveCheckouts(book.id, checkouts).length
}
