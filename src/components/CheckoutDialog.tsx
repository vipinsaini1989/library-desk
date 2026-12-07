import { useState } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LIBRARY_RULES } from '@/config/libraryRules'
import { addDays, formatDate, today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'
import type { Book, Student } from '@/types'

type Props = {
  book: Book
  students: Student[]
  // Students who already have a copy of this book.
  studentIdsWithBook: string[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CheckoutDialog({
  book,
  students,
  studentIdsWithBook,
  open,
  onOpenChange,
}: Props) {
  const addCheckout = useCheckoutStore((state) => state.addCheckout)
  const [studentId, setStudentId] = useState<string | null>(null)

  const checkedOutAt = today()
  const dueAt = addDays(checkedOutAt, LIBRARY_RULES.checkoutDays)

  const studentItems = students.map((student) => ({
    value: student.id,
    label: `${student.name} (${student.id}, Class ${student.grade}-${student.section})`,
  }))

  function handleConfirm() {
    const student = students.find((s) => s.id === studentId)
    if (!student) return

    addCheckout({
      id: crypto.randomUUID(),
      bookId: book.id,
      studentId: student.id,
      checkedOutAt,
      dueAt,
    })
    toast.success(`Checked out to ${student.name}. Due ${formatDate(dueAt)}.`)
    setStudentId(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Check out book</DialogTitle>
          <DialogDescription>{book.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label id="student-label" className="text-sm font-medium">
            Student
          </label>
          <Select items={studentItems} value={studentId} onValueChange={setStudentId}>
            <SelectTrigger aria-labelledby="student-label" className="w-full">
              <SelectValue placeholder="Choose a student" />
            </SelectTrigger>
            <SelectContent>
              {studentItems.map((item) => (
                <SelectItem
                  key={item.value}
                  value={item.value}
                  disabled={studentIdsWithBook.includes(item.value)}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <p className="text-muted-foreground">
          Due back on <span className="font-medium text-foreground">{formatDate(dueAt)}</span>{' '}
          ({LIBRARY_RULES.checkoutDays} days). Late fine is ₹{LIBRARY_RULES.finePerDayRupees} per
          day.
        </p>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!studentId}>
            Confirm checkout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
