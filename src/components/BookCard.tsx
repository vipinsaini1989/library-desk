import { Link } from 'react-router'
import { Availability } from '@/components/Availability'
import { BookCover } from '@/components/BookCover'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { Book } from '@/types'

type Props = {
  book: Book
  available: number
}

export function BookCard({ book, available }: Props) {
  return (
    <Link
      to={`/books/${book.id}`}
      className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full flex-row gap-4 p-4 transition-colors hover:bg-muted/50">
        <BookCover book={book} className="w-20" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs text-muted-foreground">{book.id}</span>
          <h2 className="leading-snug font-semibold">{book.title}</h2>
          <p className="text-muted-foreground">{book.author}</p>
          <Separator className="my-2" />
          <div className="flex items-center gap-3">
            <Badge variant="secondary">{book.subject}</Badge>
            <Separator orientation="vertical" />
            <Availability available={available} total={book.totalCopies} />
          </div>
        </div>
      </Card>
    </Link>
  )
}
