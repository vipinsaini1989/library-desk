import { Button } from '@/components/ui/button'

type Props = {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div role="alert" className="rounded-lg border p-6 text-center">
      <p className="mb-3 text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}
