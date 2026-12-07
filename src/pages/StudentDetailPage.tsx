import { useParams } from 'react-router'

export function StudentDetailPage() {
  const { studentId } = useParams()
  return <h1 className="text-2xl font-bold">Student {studentId}</h1>
}
