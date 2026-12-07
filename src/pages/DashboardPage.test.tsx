import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { DashboardPage } from './DashboardPage'

function renderDashboard() {
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  )
}

describe('DashboardPage', () => {
  beforeEach(() => localStorage.clear())

  it('shows counts from the seed checkouts', () => {
    renderDashboard()
    const overdue = screen.getByRole('link', { name: /Overdue/ })
    expect(overdue).toHaveAttribute('href', '/checkouts?tab=overdue')
    expect(within(overdue).getByText('4')).toBeInTheDocument()
    expect(within(overdue).getByText('₹80 in fines so far')).toBeInTheDocument()
    expect(
      within(screen.getByRole('link', { name: /Due today/ })).getByText('1'),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('link', { name: /Due tomorrow/ })).getByText('2'),
    ).toBeInTheDocument()
    expect(
      within(screen.getByRole('link', { name: /Fines due/ })).getByText('₹10'),
    ).toBeInTheDocument()
  })

  it('lists the most overdue first', async () => {
    renderDashboard()
    const items = await screen.findAllByRole('listitem')
    expect(items).toHaveLength(4)
    expect(within(items[0]).getByText('Diya Patel')).toBeInTheDocument()
    expect(within(items[0]).getByText('10 days late · ₹50')).toBeInTheDocument()
    expect(within(items[0]).getByRole('link', { name: /WhatsApp parent/ })).toBeInTheDocument()
  })
})
