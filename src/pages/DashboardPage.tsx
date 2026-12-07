import { Link } from 'react-router'
import { getBooks } from '@/api/books'
import { getStudents } from '@/api/students'
import { ErrorState } from '@/components/ErrorState'
import { WhatsAppButton } from '@/components/WhatsAppButton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useRequest } from '@/hooks/useRequest'
import { calcFine, getDaysLate, getDueStatus, hasUnpaidFine, isActive } from '@/lib/circulation'
import { parseISODate, today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'

export function DashboardPage() {
  const books = useRequest(getBooks)
  const students = useRequest(getStudents)
  const checkouts = useCheckoutStore((state) => state.checkouts)
  const todayDate = today()

  const active = checkouts.filter(isActive)
  const overdue = active.filter((c) => getDueStatus(c, todayDate) === 'overdue')
  const dueToday = active.filter((c) => getDueStatus(c, todayDate) === 'due-today')
  const dueSoon = active.filter((c) => getDueStatus(c, todayDate) === 'due-soon')
  const unpaid = checkouts.filter((c) => !isActive(c) && hasUnpaidFine(c, todayDate))
  const sumFines = (list: typeof checkouts) =>
    list.reduce((sum, c) => sum + calcFine(c, todayDate), 0)

  const stats = [
    {
      label: 'Overdue',
      value: overdue.length,
      note: `₹${sumFines(overdue)} in fines so far`,
      tab: 'overdue',
      urgent: overdue.length > 0,
    },
    { label: 'Due today', value: dueToday.length, note: 'Send a reminder', tab: 'due-today' },
    { label: 'Due tomorrow', value: dueSoon.length, note: 'Coming up next', tab: 'due-soon' },
    {
      label: 'Fines due',
      value: `₹${sumFines(unpaid)}`,
      note: `From ${unpaid.length} returned ${unpaid.length === 1 ? 'book' : 'books'}`,
      tab: 'fines',
    },
  ]

  const mostOverdue = [...overdue].sort((a, b) => a.dueAt.localeCompare(b.dueAt)).slice(0, 5)
  const totalCopies = books.data?.reduce((sum, b) => sum + b.totalCopies, 0) ?? 0
  const error = books.error ?? students.error
  const retry = () => {
    if (books.error) books.retry()
    if (students.error) students.retry()
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Today</h1>
        <p className="text-muted-foreground">
          {parseISODate(todayDate).toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.tab} to={`/checkouts?tab=${stat.tab}`}>
            <Card className="h-full transition-colors hover:bg-muted/50">
              <CardHeader>
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className={stat.urgent ? 'text-3xl text-destructive' : 'text-3xl'}>
                  {stat.value}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">{stat.note}</CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Most overdue</h2>
        {books.isLoading || students.isLoading ? (
          <Skeleton className="h-40" />
        ) : error || !books.data || !students.data ? (
          <ErrorState message={error?.message ?? 'Something went wrong.'} onRetry={retry} />
        ) : mostOverdue.length === 0 ? (
          <p className="text-muted-foreground">Nothing is overdue. Nice.</p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {mostOverdue.map((checkout) => {
              const book = books.data?.find((b) => b.id === checkout.bookId)
              const student = students.data?.find((s) => s.id === checkout.studentId)
              const daysLate = getDaysLate(checkout, todayDate)
              return (
                <li key={checkout.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
                  <div className="flex-1">
                    <Link
                      to={`/students/${checkout.studentId}`}
                      className="font-medium hover:underline"
                    >
                      {student?.name ?? checkout.studentId}
                    </Link>
                    <div className="text-sm text-muted-foreground">
                      {book?.title ?? checkout.bookId}
                    </div>
                  </div>
                  <span className="text-sm text-destructive">
                    {daysLate} {daysLate === 1 ? 'day' : 'days'} late · ₹
                    {calcFine(checkout, todayDate)}
                  </span>
                  {student && book && (
                    <WhatsAppButton
                      student={student}
                      book={book}
                      checkout={checkout}
                      today={todayDate}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {books.data && students.data && (
        <p className="text-sm text-muted-foreground">
          {active.length} of {totalCopies} copies checked out · {students.data.length} students ·{' '}
          <Link to="/books" className="underline">
            Browse catalog
          </Link>{' '}
          ·{' '}
          <Link to="/checkouts?tab=all" className="underline">
            All checkouts
          </Link>
        </p>
      )}
    </div>
  )
}
