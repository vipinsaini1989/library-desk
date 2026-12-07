import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { CheckoutsPage } from './CheckoutsPage'

function renderPage() {
  render(
    <MemoryRouter>
      <CheckoutsPage />
    </MemoryRouter>,
  )
}

describe('CheckoutsPage', () => {
  it('opens on the overdue tab with a WhatsApp link per row', async () => {
    renderPage()
    expect(await screen.findByRole('tab', { name: 'Overdue (4)' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(4)

    const link = within(rows[0]).getByRole('link', { name: /WhatsApp parent/ })
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/91\d{10}\?text=/)
    expect(within(rows[0]).getByText('₹50')).toBeInTheDocument()
  })

  it('shows every active checkout on the all tab', async () => {
    renderPage()
    await userEvent.click(await screen.findByRole('tab', { name: 'All checked out (11)' }))
    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(11)
  })
})
