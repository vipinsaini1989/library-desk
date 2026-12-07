import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { buildSeedCheckouts } from '@/data/seed'
import { today } from '@/lib/dates'
import { useCheckoutStore } from '@/store/checkoutStore'
import { CheckoutsPage } from './CheckoutsPage'

beforeEach(() => {
  useCheckoutStore.setState({ checkouts: buildSeedCheckouts(today()) })
})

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

describe('returns and fines', () => {
  it('returns an overdue book and collects the fine later', async () => {
    const user = userEvent.setup()
    renderPage()
    const firstRow = within(await screen.findByRole('table')).getAllByRole('row')[1]
    await user.click(within(firstRow).getByRole('button', { name: 'Return' }))

    expect(screen.getByText(/Returned 10 days late/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Collect later' }))

    expect(screen.getByRole('tab', { name: 'Overdue (3)' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Fines due (2)' })).toBeInTheDocument()
  })

  it('marks a fine as paid', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(await screen.findByRole('tab', { name: 'Fines due (1)' }))
    await user.click(screen.getByRole('button', { name: 'Mark paid' }))

    expect(screen.getByRole('tab', { name: 'Fines due (0)' })).toBeInTheDocument()
  })
})
