import type { Book } from '@/types'

// Covers come from the free Open Library Covers API.
// https://openlibrary.org/dev/docs/api/covers
export function getCoverUrl(book: Book, size: 'S' | 'M' | 'L' = 'M') {
  if (!book.coverId) return undefined
  return `https://covers.openlibrary.org/b/id/${book.coverId}-${size}.jpg`
}
