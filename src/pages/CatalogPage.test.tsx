import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { CatalogPage } from './CatalogPage'

function renderCatalog() {
  render(
    <MemoryRouter>
      <CatalogPage />
    </MemoryRouter>,
  )
}

describe('CatalogPage', () => {
  it('lists all books after loading', async () => {
    renderCatalog()
    expect(await screen.findByText('Showing 45 of 45 books')).toBeInTheDocument()
    expect(screen.getByText('Wings of Fire')).toBeInTheDocument()
  })

  it('filters books by search text', async () => {
    renderCatalog()
    await screen.findByText('Showing 45 of 45 books')

    await userEvent.type(screen.getByLabelText('Search books'), 'ruskin')

    expect(screen.getByText('Showing 2 of 45 books')).toBeInTheDocument()
    expect(screen.getByText('The Blue Umbrella')).toBeInTheDocument()
  })

  it('shows an empty state when nothing matches', async () => {
    renderCatalog()
    await screen.findByText('Showing 45 of 45 books')

    await userEvent.type(screen.getByLabelText('Search books'), 'zzzz')

    expect(screen.getByText('No books match your search.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Showing 45 of 45 books')).toBeInTheDocument()
  })
})
