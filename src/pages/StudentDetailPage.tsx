import { useCallback, useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { ApiError } from '@/api/client'
import { getBooks } from '@/api/books'
import { getStudent } from '@/api/students'
import { ErrorState } from '@/components/ErrorState'
import { ReturnDialog } from '@/components/ReturnDialog'
import { StatusBadge } from '@/components/StatusBadge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useRequest } from '@/hooks/useRequest'
import {
  buildReminderMessage,
  buildWhatsAppLink,
  calcFine,
  getDueStatus,
  hasUnpaidFine,
  isActive,
} from '@/lib/circulation'
import { formatDate, today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'
import type { Checkout } from '@/types'

export function StudentDetailPage() {
  const { studentId = '' } = useParams()
  const loadStudent = useCallback(() => getStudent(studentId), [studentId])
  const student = useRequest(loadStudent)
  const books = useRequest(getBooks)
  const allCheckouts = useCheckoutStore((state) => state.checkouts)
  const markFinePaid = useCheckoutStore((state) => state.markFinePaid)
  const [returning, setReturning] = useState<Checkout | null>(null)
  const todayDate = today()

  const backLink = (
    <Link to="/checkouts" className="text-sm text-muted-foreground hover:underline">
      ← Back to checkouts
    </Link>
  )

  if (student.isLoading || books.isLoading) {
    return (
      <div className="space-y-6">
        {backLink}
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-40" />
      </div>
    )
  }

  if (student.error instanceof ApiError && student.error.status === 404) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState message={`Student "${studentId}" was not found.`} />
      </div>
    )
  }

  const error = student.error ?? books.error
  if (error || !student.data || !books.data) {
    const retry = () => {
      if (student.error) student.retry()
      if (books.error) books.retry()
    }
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState message={error?.message ?? 'Something went wrong.'} onRetry={retry} />
      </div>
    )
  }

  const currentStudent = student.data
  const bookList = books.data
  const findBook = (id: string) => bookList.find((b) => b.id === id)

  const checkouts = allCheckouts
    .filter((c) => c.studentId === currentStudent.id)
    .sort((a, b) => b.checkedOutAt.localeCompare(a.checkedOutAt))
  const current = checkouts.filter(isActive)
  const past = checkouts.filter((c) => !isActive(c))
  const finesDue = checkouts
    .filter((c) => hasUnpaidFine(c, todayDate))
    .reduce((sum, c) => sum + calcFine(c, todayDate), 0)

  function handleFinePaid(checkout: Checkout) {
    markFinePaid(checkout.id)
    toast.success(`Fine of ₹${calcFine(checkout, todayDate)} marked as paid.`)
  }

  return (
    <div className="space-y-8">
      {backLink}

      <div className="space-y-2">
        <span className="text-sm text-muted-foreground">{currentStudent.id}</span>
        <h1 className="text-3xl font-bold">{currentStudent.name}</h1>
        <p className="text-muted-foreground">
          Class {currentStudent.grade}-{currentStudent.section} · Roll no{' '}
          {currentStudent.rollNo}
        </p>
        <Separator className="my-3" />
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Parent: {currentStudent.parentName} ({currentStudent.parentPhone})
          </span>
          <Separator orientation="vertical" />
          <span className={finesDue > 0 ? 'font-semibold text-destructive' : 'font-semibold'}>
            {finesDue > 0 ? `₹${finesDue} fine due` : 'No fines due'}
          </span>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Checked out now ({current.length})</h2>
        {current.length === 0 ? (
          <p className="text-muted-foreground">No books checked out.</p>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book</TableHead>
                  <TableHead>Checked out</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Fine</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {current.map((checkout) => {
                  const book = findBook(checkout.bookId)
                  const fine = calcFine(checkout, todayDate)
                  return (
                    <TableRow key={checkout.id}>
                      <TableCell className="max-w-64 truncate">
                        <Link to={`/books/${checkout.bookId}`} className="hover:underline">
                          {book?.title ?? checkout.bookId}
                        </Link>
                      </TableCell>
                      <TableCell>{formatDate(checkout.checkedOutAt)}</TableCell>
                      <TableCell>{formatDate(checkout.dueAt)}</TableCell>
                      <TableCell>
                        <StatusBadge status={getDueStatus(checkout, todayDate)} />
                      </TableCell>
                      <TableCell className="text-right">{fine > 0 ? `₹${fine}` : '—'}</TableCell>
                      <TableCell className="space-x-2 text-right">
                        {book && (
                          <a
                            href={buildWhatsAppLink(
                              currentStudent.parentPhone,
                              buildReminderMessage(currentStudent, book, checkout, todayDate),
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className={buttonVariants({ variant: 'outline', size: 'sm' })}
                          >
                            <MessageCircle />
                            WhatsApp parent
                          </a>
                        )}
                        <Button size="sm" onClick={() => setReturning(checkout)}>
                          Return
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">History ({past.length})</h2>
        {past.length === 0 ? (
          <p className="text-muted-foreground">No returned books yet.</p>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book</TableHead>
                  <TableHead>Checked out</TableHead>
                  <TableHead>Returned</TableHead>
                  <TableHead className="text-right">Fine</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {past.map((checkout) => {
                  const book = findBook(checkout.bookId)
                  const fine = calcFine(checkout, todayDate)
                  const unpaid = hasUnpaidFine(checkout, todayDate)
                  return (
                    <TableRow key={checkout.id}>
                      <TableCell className="max-w-64 truncate">
                        <Link to={`/books/${checkout.bookId}`} className="hover:underline">
                          {book?.title ?? checkout.bookId}
                        </Link>
                      </TableCell>
                      <TableCell>{formatDate(checkout.checkedOutAt)}</TableCell>
                      <TableCell>
                        {checkout.returnedAt && formatDate(checkout.returnedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        {fine === 0 ? '—' : unpaid ? `₹${fine} due` : `₹${fine} paid`}
                      </TableCell>
                      <TableCell className="text-right">
                        {unpaid && (
                          <Button size="sm" onClick={() => handleFinePaid(checkout)}>
                            Mark paid
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {returning && (
        <ReturnDialog
          checkout={returning}
          book={findBook(returning.bookId)}
          student={currentStudent}
          onClose={() => setReturning(null)}
        />
      )}
    </div>
  )
}
