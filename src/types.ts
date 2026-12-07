export type Subject =
  | 'Science'
  | 'Maths'
  | 'History'
  | 'Geography'
  | 'Fiction'
  | 'Biography'
  | 'Computers'
  | 'English'

export type Book = {
  id: string
  title: string
  author: string
  subject: Subject
  totalCopies: number
  coverId?: number // Open Library cover id; missing means no cover found
  publishedYear?: number
  pages?: number
}

export type Student = {
  id: string
  name: string
  grade: string
  section: string
  rollNo: number
  parentName: string
  parentPhone: string // E.164 format, used for WhatsApp reminders
}

export type Checkout = {
  id: string
  bookId: string
  studentId: string
  checkedOutAt: string // YYYY-MM-DD
  dueAt: string // YYYY-MM-DD
  returnedAt?: string // YYYY-MM-DD
}
