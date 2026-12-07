import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { StudentDetailPage } from './StudentDetailPage'

function renderStudent(studentId: string) {
  render(
    <MemoryRouter initialEntries={[`/students/${studentId}`]}>
      <Routes>
        <Route path="/students/:studentId" element={<StudentDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('StudentDetailPage', () => {
  beforeEach(() => localStorage.clear())

  it('shows not found for an unknown student', async () => {
    renderStudent('S999')
    expect(await screen.findByText('Student "S999" was not found.')).toBeInTheDocument()
  })

  it('shows an overdue book with parent contact', async () => {
    renderStudent('S004') // 10 days overdue
    expect(await screen.findByText('Diya Patel')).toBeInTheDocument()
    expect(screen.getByText('Parent: Nisha Patel (+919000000004)')).toBeInTheDocument()
    expect(screen.getByText('Checked out now (1)')).toBeInTheDocument()
    expect(screen.getByText('Overdue')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /WhatsApp parent/ })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/919000000004'),
    )
  })

  it('marks an unpaid fine as paid', async () => {
    const user = userEvent.setup()
    renderStudent('S009') // returned 2 days late
    expect(await screen.findByText('₹10 fine due')).toBeInTheDocument()
    expect(screen.getByText('₹10 due')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mark paid' }))

    expect(screen.getByText('No fines due')).toBeInTheDocument()
    expect(screen.getByText('₹10 paid')).toBeInTheDocument()
  })
})
