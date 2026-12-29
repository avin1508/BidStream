import { render, screen } from '@testing-library/react'
import App from './App.jsx'

test('shows the app name', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'BidStream' })).toBeInTheDocument()
})
