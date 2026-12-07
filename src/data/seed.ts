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

// Stored as "days ago" so there is always something due or overdue.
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
