import books from '@/data/books.json'
import type { Book } from '@/types'
import { searchBooks } from './searchBooks'

const allBooks = books as Book[]
const titles = (query: string) => searchBooks(allBooks, query).map((b) => b.title)

describe('searchBooks', () => {
  it('returns every book for an empty query', () => {
    expect(searchBooks(allBooks, '  ')).toHaveLength(allBooks.length)
  })

  it('finds by part of the title or author, ignoring case', () => {
    expect(titles('wings')).toContain('Wings of Fire')
    expect(titles('RUSKIN')).toEqual(
      expect.arrayContaining(['The Room on the Roof', 'The Blue Umbrella']),
    )
  })

  it('forgives typos', () => {
    expect(titles('harry poter')[0]).toBe("Harry Potter and the Philosopher's Stone")
    expect(titles('feynmann')).toContain("Surely You're Joking, Mr. Feynman!")
  })

  it('ignores word order and accents', () => {
    expect(titles('potter harry')[0]).toBe("Harry Potter and the Philosopher's Stone")
    expect(titles('exupery')).toContain('The Little Prince')
  })

  it('matches IDs exactly by prefix', () => {
    expect(searchBooks(allBooks, 'B003').map((b) => b.id)).toEqual(['B003'])
    expect(searchBooks(allBooks, 'b03')).toHaveLength(10)
  })

  it('returns nothing for nonsense', () => {
    expect(titles('zzzz')).toEqual([])
  })
})
