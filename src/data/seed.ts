import { LIBRARY_RULES } from '@/config/libraryRules'
import { addDays } from '@/lib/dates'
import type { Checkout } from '@/types'
import seedCheckouts from './seedCheckouts.json'

type SeedCheckout = {
  id: string
  bookId: string
  studentId: string
  checkedOutDaysAgo: number
  returnedDaysAgo?: number
}

// Seed dates are stored as "days ago" so the demo always has books that are
// due tomorrow, due today and overdue, no matter when the app is opened.
export function buildSeedCheckouts(todayDate: string): Checkout[] {
  return (seedCheckouts as SeedCheckout[]).map((seed) => {
    const checkedOutAt = addDays(todayDate, -seed.checkedOutDaysAgo)
    return {
      id: seed.id,
      bookId: seed.bookId,
      studentId: seed.studentId,
      checkedOutAt,
      dueAt: addDays(checkedOutAt, LIBRARY_RULES.checkoutDays),
      returnedAt:
        seed.returnedDaysAgo === undefined
          ? undefined
          : addDays(todayDate, -seed.returnedDaysAgo),
    }
  })
}
