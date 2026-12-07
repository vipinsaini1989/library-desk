import students from '@/data/students.json'
import type { Student } from '@/types'
import { ApiError, mockRequest } from './client'

const allStudents = students as Student[]

export function getStudents(): Promise<Student[]> {
  return mockRequest(() => allStudents)
}

export function getStudent(id: string): Promise<Student> {
  return mockRequest(() => {
    const student = allStudents.find((s) => s.id === id)
    if (!student) throw new ApiError(404, `No student found with id ${id}`)
    return student
  })
}
