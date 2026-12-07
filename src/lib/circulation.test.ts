import {
  buildReminderMessage,
  buildWhatsAppLink,
  calcFine,
  getActiveCheckouts,
  getAvailableCopies,
  getDueStatus,
  hasUnpaidFine,
} from './circulation'
import type { Book, Checkout, Student } from '@/types'

const book: Book = {
  id: 'B1',
  title: 'Wings of Fire',
  author: 'A. P. J. Abdul Kalam',
  subject: 'Biography',
  totalCopies: 3,
}

const student: Student = {
  id: 'S1',
  name: 'Aarav Sharma',
  grade: '8',
  section: 'A',
  rollNo: 1,
  parentName: 'Rajesh Sharma',
  parentPhone: '+919000000001',
}

function checkout(overrides: Partial<Checkout> = {}): Checkout {
  return {
    id: 'C1',
    bookId: 'B1',
    studentId: 'S1',
    checkedOutAt: '2026-12-01',
    dueAt: '2026-12-16',
    ...overrides,
  }
}

describe('availability', () => {
  const checkouts = [
    checkout({ id: 'C1' }),
    checkout({ id: 'C2', returnedAt: '2026-12-10' }),
    checkout({ id: 'C3', bookId: 'B2' }),
  ]

  it('lists only active checkouts of the book', () => {
    expect(getActiveCheckouts('B1', checkouts).map((c) => c.id)).toEqual(['C1'])
  })

  it('counts available copies', () => {
    expect(getAvailableCopies(book, checkouts)).toBe(2)
    expect(getAvailableCopies(book, [])).toBe(3)
  })
})

describe('getDueStatus', () => {
  it.each([
    ['2026-12-10', 'on-time'],
    ['2026-12-15', 'due-soon'],
    ['2026-12-16', 'due-today'],
    ['2026-12-17', 'overdue'],
  ])('on %s it is %s', (today, status) => {
    expect(getDueStatus(checkout(), today)).toBe(status)
  })

  it('is returned once the book is back, even if late', () => {
    expect(getDueStatus(checkout({ returnedAt: '2026-12-20' }), '2026-12-25')).toBe('returned')
  })
})

describe('calcFine', () => {
  it('is zero until the due date has passed', () => {
    expect(calcFine(checkout(), '2026-12-16')).toBe(0)
  })

  it('charges ₹5 for each day late', () => {
    expect(calcFine(checkout(), '2026-12-17')).toBe(5)
    expect(calcFine(checkout(), '2026-12-26')).toBe(50)
  })

  it('stops counting on the return date', () => {
    expect(calcFine(checkout({ returnedAt: '2026-12-19' }), '2026-12-30')).toBe(15)
  })

  it('is unpaid until marked paid', () => {
    const late = checkout({ returnedAt: '2026-12-19' })
    expect(hasUnpaidFine(late, '2026-12-30')).toBe(true)
    expect(hasUnpaidFine({ ...late, finePaid: true }, '2026-12-30')).toBe(false)
    expect(hasUnpaidFine(checkout(), '2026-12-10')).toBe(false)
  })
})

describe('reminders', () => {
  it('mentions the fine when overdue', () => {
    const message = buildReminderMessage(student, book, checkout(), '2026-12-19')
    expect(message).toContain('Hello Rajesh Sharma')
    expect(message).toContain('3 days late')
    expect(message).toContain('₹15')
  })

  it('says today when due today', () => {
    const message = buildReminderMessage(student, book, checkout(), '2026-12-16')
    expect(message).toContain('"Wings of Fire" today')
  })

  it('gives the due date before it is due', () => {
    const message = buildReminderMessage(student, book, checkout(), '2026-12-15')
    expect(message).toContain('by 16 Dec 2026')
  })

  it('builds a wa.me link with only digits and an encoded message', () => {
    expect(buildWhatsAppLink('+91 90000 00001', 'Hi there')).toBe(
      'https://wa.me/919000000001?text=Hi%20there',
    )
  })
})
