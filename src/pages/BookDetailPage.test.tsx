import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { BookDetailPage } from './BookDetailPage'

function renderBook(bookId: string) {
  render(
    <MemoryRouter initialEntries={[`/books/${bookId}`]}>
      <Routes>
        <Route path="/books/:bookId" element={<BookDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('BookDetailPage', () => {
  beforeEach(() => localStorage.clear())

  it('shows not found for an unknown book', async () => {
    renderBook('B999')
    expect(await screen.findByText('Book "B999" was not found.')).toBeInTheDocument()
  })

  it('disables checkout when no copies are left', async () => {
    renderBook('B024') // all 3 copies are out in the seed data
    expect(await screen.findByText('0 of 3 available')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check out' })).toBeDisabled()
  })

  it('checks out a book to a student', async () => {
    const user = userEvent.setup()
    renderBook('B009') // 3 copies, none out
    expect(await screen.findByText('3 of 3 available')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Check out' }))
    await user.click(screen.getByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: /Aarav Sharma/ }))
    await user.click(screen.getByRole('button', { name: 'Confirm checkout' }))

    expect(await screen.findByText('2 of 3 available')).toBeInTheDocument()
    expect(screen.getByText('Currently checked out (1)')).toBeInTheDocument()
  })
})
