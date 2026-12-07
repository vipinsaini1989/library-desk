import { render, screen } from '@testing-library/react'
import App from './App'

it('renders the dashboard by default', async () => {
  render(<App />)
  expect(
    await screen.findByRole('heading', { name: 'Dashboard' }),
  ).toBeInTheDocument()
})
