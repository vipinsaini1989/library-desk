import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { calcFine, getDaysLate } from '@/lib/circulation'
import { today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'
import type { Book, Checkout, Student } from '@/types'

type Props = {
  checkout: Checkout
  book?: Book
  student?: Student
  onClose: () => void
}

export function ReturnDialog({ checkout, book, student, onClose }: Props) {
  const markReturned = useCheckoutStore((state) => state.markReturned)
  const markFinePaid = useCheckoutStore((state) => state.markFinePaid)

  const todayDate = today()
  const daysLate = getDaysLate(checkout, todayDate)
  const fine = calcFine(checkout, todayDate)

  function handleReturn(collectNow: boolean) {
    markReturned(checkout.id, todayDate)
    if (collectNow) markFinePaid(checkout.id)

    if (fine === 0) toast.success('Book returned.')
    else if (collectNow) toast.success(`Book returned. Fine of ₹${fine} collected.`)
    else toast.success(`Book returned. ₹${fine} added to fines due.`)
    onClose()
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Return book</DialogTitle>
          <DialogDescription>
            {book?.title} from {student?.name}
          </DialogDescription>
        </DialogHeader>

        {fine > 0 ? (
          <p>
            Returned {daysLate} {daysLate === 1 ? 'day' : 'days'} late. Fine is{' '}
            <span className="font-semibold">₹{fine}</span>.
          </p>
        ) : (
          <p>Returned on time. No fine.</p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {fine > 0 ? (
            <>
              <Button variant="outline" onClick={() => handleReturn(false)}>
                Collect later
              </Button>
              <Button onClick={() => handleReturn(true)}>Collect ₹{fine} now</Button>
            </>
          ) : (
            <Button onClick={() => handleReturn(false)}>Confirm return</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
