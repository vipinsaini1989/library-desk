import books from './books.json'
import { buildSeedCheckouts } from './seed'
import students from './students.json'

describe('buildSeedCheckouts', () => {
  const checkouts = buildSeedCheckouts('2026-12-07')

  it('sets the due date 15 days after checkout', () => {
    const dueTomorrow = checkouts.find((c) => c.id === 'C001')
    expect(dueTomorrow?.checkedOutAt).toBe('2026-11-23')
    expect(dueTomorrow?.dueAt).toBe('2026-12-08')
  })

  it('only references books and students that exist', () => {
    const bookIds = new Set(books.map((b) => b.id))
    const studentIds = new Set(students.map((s) => s.id))
    for (const c of checkouts) {
      expect(bookIds.has(c.bookId)).toBe(true)
      expect(studentIds.has(c.studentId)).toBe(true)
    }
  })

  it('never checks out more copies than the library owns', () => {
    for (const book of books) {
      const out = checkouts.filter((c) => c.bookId === book.id && !c.returnedAt)
      expect(out.length).toBeLessThanOrEqual(book.totalCopies)
    }
  })
})
