import type { Book } from '@/types'

// https://openlibrary.org/dev/docs/api/covers
export function getCoverUrl(book: Book, size: 'S' | 'M' | 'L' = 'M') {
  if (!book.coverId) return undefined
  return `https://covers.openlibrary.org/b/id/${book.coverId}-${size}.jpg`
}
