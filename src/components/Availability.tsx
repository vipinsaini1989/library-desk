import { cn } from '@/lib/utils'

type Props = {
  available: number
  total: number
  className?: string
}

export function Availability({ available, total, className }: Props) {
  const color = available > 0 ? 'text-green-700' : 'text-destructive'
  return (
    <p className={cn('font-semibold', color, className)}>
      {available} of {total} available
    </p>
  )
}
