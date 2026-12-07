import { Link } from 'react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { calcFine, getDueStatus, hasUnpaidFine, isActive } from '@/lib/circulation'
import { parseISODate, today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'

export function DashboardPage() {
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
    </div>
  )
}
