import Fuse from 'fuse.js'
import type { Book } from '@/types'

const ID_PATTERN = /^b\d+$/i

export function searchBooks(books: Book[], query: string): Book[] {
  const search = query.trim()
  if (!search) return books

  if (ID_PATTERN.test(search)) {
    return books.filter((book) => book.id.toLowerCase().startsWith(search.toLowerCase()))
  }

  const fuse = new Fuse(books, {
    keys: [
      { name: 'title', weight: 2 },
      { name: 'author', weight: 1 },
    ],
    threshold: 0.2,
    ignoreLocation: true,
    ignoreDiacritics: true,
    useExtendedSearch: true,
  })
  return fuse.search(search).map((result) => result.item)
}
