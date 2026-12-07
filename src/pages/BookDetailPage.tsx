import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { getBook } from '@/api/books'
import { getStudents } from '@/api/students'
import { Availability } from '@/components/Availability'
import { BookCover } from '@/components/BookCover'
import { CheckoutDialog } from '@/components/CheckoutDialog'
import { ErrorState } from '@/components/ErrorState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { useRequest } from '@/hooks/useRequest'
import { getActiveCheckouts } from '@/lib/circulation'
import { daysBetween, formatDate, today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'

export function BookDetailPage() {
  const { bookId = '' } = useParams()
  const loadBook = useCallback(() => getBook(bookId), [bookId])
  const book = useRequest(loadBook)
  const students = useRequest(getStudents)
  const checkouts = useCheckoutStore((state) => state.checkouts)
  const [dialogOpen, setDialogOpen] = useState(false)

  const backLink = (
    <Link to="/books" className="text-sm text-muted-foreground hover:underline">
      ← Back to catalog
    </Link>
  )

  if (book.isLoading || students.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="flex gap-8">
          <Skeleton className="aspect-2/3 w-56" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-5 w-1/4" />
          </div>
        </div>
      </div>
    )
  }

  if (book.error instanceof ApiError && book.error.status === 404) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState message={`Book "${bookId}" was not found.`} />
      </div>
    )
  }

  const error = book.error ?? students.error
  if (error || !book.data || !students.data) {
    const retry = () => {
      if (book.error) book.retry()
      if (students.error) students.retry()
    }
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState message={error?.message ?? 'Something went wrong.'} onRetry={retry} />
      </div>
    )
  }

  const currentBook = book.data
  const activeCheckouts = getActiveCheckouts(currentBook.id, checkouts)
  const available = currentBook.totalCopies - activeCheckouts.length
  const nextDue = activeCheckouts.map((c) => c.dueAt).sort()[0]
  const details = [
    currentBook.publishedYear && `Published ${currentBook.publishedYear}`,
    currentBook.pages && `${currentBook.pages} pages`,
    `${currentBook.totalCopies} ${currentBook.totalCopies === 1 ? 'copy' : 'copies'} in library`,
  ].filter(Boolean)

  return (
    <div className="space-y-8">
      {backLink}

      <div className="flex flex-col gap-8 sm:flex-row">
        <BookCover book={currentBook} size="L" className="w-56" />

        <div className="flex flex-1 flex-col gap-2">
          <span className="text-sm text-muted-foreground">{currentBook.id}</span>
          <h1 className="text-3xl font-bold">{currentBook.title}</h1>
          <p className="text-lg text-muted-foreground">{currentBook.author}</p>
          <Separator className="my-3" />
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{currentBook.subject}</Badge>
            <Separator orientation="vertical" />
            <Availability
              available={available}
              total={currentBook.totalCopies}
              className="text-lg"
            />
          </div>
          <p className="text-sm text-muted-foreground">{details.join(' · ')}</p>

          <div className="mt-4">
            <Button size="lg" onClick={() => setDialogOpen(true)} disabled={available === 0}>
              Check out
            </Button>
            {available === 0 && nextDue && (
              <p className="mt-2 text-sm text-muted-foreground">
                No copies left. Next one is due back on {formatDate(nextDue)}.
              </p>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Currently checked out ({activeCheckouts.length})</h2>
        {activeCheckouts.length === 0 ? (
          <p className="text-muted-foreground">All copies are on the shelf.</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {activeCheckouts.map((checkout) => {
              const student = students.data?.find((s) => s.id === checkout.studentId)
              const daysLate = daysBetween(checkout.dueAt, today())
              return (
                <li key={checkout.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3">
                  <Link
                    to={`/students/${checkout.studentId}`}
                    className="font-medium hover:underline"
                  >
                    {student?.name ?? checkout.studentId}
                  </Link>
                  {student && (
                    <span className="text-sm text-muted-foreground">
                      Class {student.grade}-{student.section}
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground">
                    Due {formatDate(checkout.dueAt)}
                  </span>
                  {daysLate > 0 && <Badge variant="destructive">Overdue</Badge>}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <CheckoutDialog
        book={currentBook}
        students={students.data}
        studentIdsWithBook={activeCheckouts.map((c) => c.studentId)}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  )
}
