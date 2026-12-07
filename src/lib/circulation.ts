import { LIBRARY_RULES } from '@/config/libraryRules'
import { daysBetween, formatDate } from '@/lib/dates'
import type { Book, Checkout, Student } from '@/types'

export type DueStatus = 'returned' | 'overdue' | 'due-today' | 'due-soon' | 'on-time'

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

export function getDueStatus(checkout: Checkout, today: string): DueStatus {
  if (checkout.returnedAt) return 'returned'
  const daysLeft = daysBetween(today, checkout.dueAt)
  if (daysLeft < 0) return 'overdue'
  if (daysLeft === 0) return 'due-today'
  if (daysLeft <= LIBRARY_RULES.remindDaysBeforeDue) return 'due-soon'
  return 'on-time'
}

export function getDaysLate(checkout: Checkout, today: string) {
  const end = checkout.returnedAt ?? today
  return Math.max(0, daysBetween(checkout.dueAt, end))
}

export function calcFine(checkout: Checkout, today: string) {
  return getDaysLate(checkout, today) * LIBRARY_RULES.finePerDayRupees
}

export function hasUnpaidFine(checkout: Checkout, today: string) {
  return !checkout.finePaid && calcFine(checkout, today) > 0
}

export function buildReminderMessage(
  student: Student,
  book: Book,
  checkout: Checkout,
  today: string,
) {
  const greeting = `Hello ${student.parentName}, this is the school library.`
  const dueDate = formatDate(checkout.dueAt)
  const status = getDueStatus(checkout, today)

  if (status === 'overdue') {
    const daysLate = getDaysLate(checkout, today)
    const fine = calcFine(checkout, today)
    return `${greeting} ${student.name} had to return "${book.title}" on ${dueDate}. It is ${daysLate} ${daysLate === 1 ? 'day' : 'days'} late and the fine so far is ₹${fine} (₹${LIBRARY_RULES.finePerDayRupees} per day). Please send the book back as soon as possible.`
  }
  if (status === 'due-today') {
    return `${greeting} ${student.name} has to return "${book.title}" today. A fine of ₹${LIBRARY_RULES.finePerDayRupees} per day starts from tomorrow.`
  }
  return `${greeting} A reminder that ${student.name} has to return "${book.title}" by ${dueDate}. Thank you.`
}

export function buildWhatsAppLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
