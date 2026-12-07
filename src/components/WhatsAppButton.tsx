import { MessageCircle } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { buildReminderMessage, buildWhatsAppLink } from '@/lib/circulation'
import type { Book, Checkout, Student } from '@/types'

type Props = {
  student: Student
  book: Book
  checkout: Checkout
  today: string
}

export function WhatsAppButton({ student, book, checkout, today }: Props) {
  return (
    <a
      href={buildWhatsAppLink(
        student.parentPhone,
        buildReminderMessage(student, book, checkout, today),
      )}
      target="_blank"
      rel="noreferrer"
      className={buttonVariants({ variant: 'outline', size: 'sm' })}
    >
      <MessageCircle />
      WhatsApp parent
    </a>
  )
}
