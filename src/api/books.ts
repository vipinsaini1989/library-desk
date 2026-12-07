import books from '@/data/books.json'
import type { Book } from '@/types'
import { ApiError, mockRequest } from './client'

const allBooks = books as Book[]

export function getBooks(): Promise<Book[]> {
  return mockRequest(() => allBooks)
}

export function getBook(id: string): Promise<Book> {
  return mockRequest(() => {
    const book = allBooks.find((b) => b.id === id)
    if (!book) throw new ApiError(404, `No book found with id ${id}`)
    return book
  })
}
