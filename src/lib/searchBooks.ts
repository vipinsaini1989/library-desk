import Fuse from 'fuse.js'
import type { Book } from '@/types'

// Book IDs look like "B031". An ID search should be exact, not fuzzy.
const ID_PATTERN = /^b\d+$/i

// Finds books by title or author, forgiving typos, accents and word order.
// An ID-like query ("B03") matches IDs that start with it instead.
export function searchBooks(books: Book[], query: string): Book[] {
  const search = query.trim()
  if (!search) return books

  if (ID_PATTERN.test(search)) {
    return books.filter((book) => book.id.toLowerCase().startsWith(search.toLowerCase()))
  }

  const fuse = new Fuse(books, {
    keys: [
      { name: 'title', weight: 2 }, // a title match counts more than an author match
      { name: 'author', weight: 1 },
    ],
    threshold: 0.2, // 0 = exact only, 1 = matches anything
    ignoreLocation: true, // the text can be anywhere in the title, not just the start
    ignoreDiacritics: true, // "exupery" finds "Exupéry"
    useExtendedSearch: true, // each word is matched on its own, so word order doesn't matter
  })
  return fuse.search(search).map((result) => result.item)
}
