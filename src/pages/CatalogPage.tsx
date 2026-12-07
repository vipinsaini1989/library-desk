import { useSearchParams } from 'react-router'
import { getBooks } from '@/api/books'
import { BookCard } from '@/components/BookCard'
import { ErrorState } from '@/components/ErrorState'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useRequest } from '@/hooks/useRequest'
import { getAvailableCopies } from '@/lib/circulation'
import { useCheckoutStore } from '@/store/checkoutStore'

const ALL = 'all'

export function CatalogPage() {
  // Search and subject live in the URL, so they survive going back from a book.
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const subject = searchParams.get('subject') ?? ALL

  const { data: books, error, isLoading, retry } = useRequest(getBooks)
  const checkouts = useCheckoutStore((state) => state.checkouts)

  function updateParam(key: string, value: string) {
    setSearchParams(
      (params) => {
        if (value && value !== ALL) params.set(key, value)
        else params.delete(key)
        return params
      },
      { replace: true },
    )
  }

  const subjects = [...new Set((books ?? []).map((book) => book.subject))].sort()
  const subjectItems = [
    { value: ALL, label: 'All subjects' },
    ...subjects.map((name) => ({ value: name, label: name })),
  ]

  const search = query.trim().toLowerCase()
  const filteredBooks = (books ?? []).filter((book) => {
    const matchesSubject = subject === ALL || book.subject === subject
    const matchesSearch =
      book.title.toLowerCase().includes(search) ||
      book.author.toLowerCase().includes(search) ||
      book.id.toLowerCase().includes(search)
    return matchesSubject && matchesSearch
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Catalog</h1>

      <div className="flex flex-wrap gap-3">
        <Input
          type="search"
          placeholder="Search by title, author or ID"
          aria-label="Search books"
          value={query}
          onChange={(event) => updateParam('q', event.target.value)}
          className="max-w-sm"
        />
        <Select
          items={subjectItems}
          value={subject}
          onValueChange={(value) => updateParam('subject', value ?? ALL)}
        >
          <SelectTrigger aria-label="Filter by subject" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {subjectItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-40 rounded-xl" />
          ))}
        </div>
      )}

      {error && <ErrorState message={error.message} onRetry={retry} />}

      {books && !isLoading && (
        <>
          <p className="text-sm text-muted-foreground">
            Showing {filteredBooks.length} of {books.length} books
          </p>

          {filteredBooks.length === 0 ? (
            <div className="rounded-lg border p-6 text-center">
              <p className="mb-3 text-muted-foreground">No books match your search.</p>
              <Button variant="outline" onClick={() => setSearchParams({}, { replace: true })}>
                Clear filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  available={getAvailableCopies(book, checkouts)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
