import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { getBooks } from '@/api/books'
import { getStudents } from '@/api/students'
import { ErrorState } from '@/components/ErrorState'
import { ReturnDialog } from '@/components/ReturnDialog'
import { StatusBadge } from '@/components/StatusBadge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRequest } from '@/hooks/useRequest'
import {
  buildReminderMessage,
  buildWhatsAppLink,
  calcFine,
  getDueStatus,
  hasUnpaidFine,
  isActive,
  type DueStatus,
} from '@/lib/circulation'
import { formatDate, today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'
import type { Checkout } from '@/types'

type Row = {
  checkout: Checkout
  status: DueStatus
  unpaidFine: boolean
}

const TABS: { value: string; label: string; show: (row: Row) => boolean }[] = [
  { value: 'overdue', label: 'Overdue', show: (row) => row.status === 'overdue' },
  { value: 'due-today', label: 'Due today', show: (row) => row.status === 'due-today' },
  { value: 'due-soon', label: 'Due tomorrow', show: (row) => row.status === 'due-soon' },
  { value: 'all', label: 'All checked out', show: (row) => row.status !== 'returned' },
  {
    value: 'fines',
    label: 'Fines due',
    show: (row) => row.status === 'returned' && row.unpaidFine,
  },
]

export function CheckoutsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = TABS.find((t) => t.value === searchParams.get('tab')) ?? TABS[0]

  const books = useRequest(getBooks)
  const students = useRequest(getStudents)
  const checkouts = useCheckoutStore((state) => state.checkouts)
  const markFinePaid = useCheckoutStore((state) => state.markFinePaid)
  const [returning, setReturning] = useState<Checkout | null>(null)
  const todayDate = today()

  if (books.isLoading || students.isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Checkouts</h1>
        <Skeleton className="h-8 w-96" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  const error = books.error ?? students.error
  if (error || !books.data || !students.data) {
    const retry = () => {
      if (books.error) books.retry()
      if (students.error) students.retry()
    }
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Checkouts</h1>
        <ErrorState message={error?.message ?? 'Something went wrong.'} onRetry={retry} />
      </div>
    )
  }

  const bookList = books.data
  const studentList = students.data
  const findBook = (id: string) => bookList.find((b) => b.id === id)
  const findStudent = (id: string) => studentList.find((s) => s.id === id)

  const rows = checkouts
    .filter((checkout) => isActive(checkout) || hasUnpaidFine(checkout, todayDate))
    .map((checkout) => ({
      checkout,
      book: findBook(checkout.bookId),
      student: findStudent(checkout.studentId),
      status: getDueStatus(checkout, todayDate),
      fine: calcFine(checkout, todayDate),
      unpaidFine: hasUnpaidFine(checkout, todayDate),
    }))
    .sort((a, b) => a.checkout.dueAt.localeCompare(b.checkout.dueAt))

  const visibleRows = rows.filter(tab.show)

  function handleFinePaid(checkout: Checkout, fine: number) {
    markFinePaid(checkout.id)
    toast.success(`Fine of ₹${fine} marked as paid.`)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Checkouts</h1>

      <Tabs
        value={tab.value}
        onValueChange={(value) => setSearchParams({ tab: value }, { replace: true })}
      >
        <TabsList>
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label} ({rows.filter(t.show).length})
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={tab.value} className="mt-4">
          {visibleRows.length === 0 ? (
            <p className="rounded-lg border p-6 text-center text-muted-foreground">
              Nothing here right now.
            </p>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Book</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Fine</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleRows.map(({ checkout, book, student, status, fine }) => (
                    <TableRow key={checkout.id}>
                      <TableCell>
                        <Link
                          to={`/students/${checkout.studentId}`}
                          className="font-medium hover:underline"
                        >
                          {student?.name ?? checkout.studentId}
                        </Link>
                        {student && (
                          <div className="text-muted-foreground">
                            Class {student.grade}-{student.section}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="max-w-64 truncate">
                        <Link to={`/books/${checkout.bookId}`} className="hover:underline">
                          {book?.title ?? checkout.bookId}
                        </Link>
                      </TableCell>
                      <TableCell>{formatDate(checkout.dueAt)}</TableCell>
                      <TableCell>
                        <StatusBadge status={status} />
                      </TableCell>
                      <TableCell className="text-right">
                        {fine > 0 ? `₹${fine}` : '—'}
                      </TableCell>
                      <TableCell className="space-x-2 text-right">
                        {status === 'returned' && (
                          <Button size="sm" onClick={() => handleFinePaid(checkout, fine)}>
                            Mark paid
                          </Button>
                        )}
                        {status !== 'returned' && student && book && (
                          <a
                            href={buildWhatsAppLink(
                              student.parentPhone,
                              buildReminderMessage(student, book, checkout, todayDate),
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className={buttonVariants({ variant: 'outline', size: 'sm' })}
                          >
                            <MessageCircle />
                            WhatsApp parent
                          </a>
                        )}
                        {status !== 'returned' && (
                          <Button size="sm" onClick={() => setReturning(checkout)}>
                            Return
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {returning && (
        <ReturnDialog
          checkout={returning}
          book={findBook(returning.bookId)}
          student={findStudent(returning.studentId)}
          onClose={() => setReturning(null)}
        />
      )}
    </div>
  )
}
