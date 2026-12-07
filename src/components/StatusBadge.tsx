import { Badge } from '@/components/ui/badge'
import type { DueStatus } from '@/lib/circulation'

const LABELS: Record<DueStatus, string> = {
  overdue: 'Overdue',
  'due-today': 'Due today',
  'due-soon': 'Due tomorrow',
  'on-time': 'On time',
  returned: 'Returned',
}

const VARIANTS = {
  overdue: 'destructive',
  'due-today': 'default',
  'due-soon': 'secondary',
  'on-time': 'outline',
  returned: 'outline',
} as const

export function StatusBadge({ status }: { status: DueStatus }) {
  return <Badge variant={VARIANTS[status]}>{LABELS[status]}</Badge>
}
