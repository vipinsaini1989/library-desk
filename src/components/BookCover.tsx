import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { getCoverUrl } from '@/lib/bookCover'
import { cn } from '@/lib/utils'
import type { Book } from '@/types'

type Props = {
  book: Book
  size?: 'S' | 'M' | 'L'
  className?: string
}

// Shows the Open Library cover, or a book icon when there is none.
export function BookCover({ book, size = 'M', className }: Props) {
  const [failed, setFailed] = useState(false)
  const url = getCoverUrl(book, size)

  return (
    <div
      className={cn('aspect-2/3 shrink-0 overflow-hidden rounded-md bg-muted', className)}
    >
      {url && !failed ? (
        <img
          src={url}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <BookOpen className="size-1/3" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}
