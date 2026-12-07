import { useParams } from 'react-router'

export function BookDetailPage() {
  const { bookId } = useParams()
  return <h1 className="text-2xl font-bold">Book {bookId}</h1>
}
