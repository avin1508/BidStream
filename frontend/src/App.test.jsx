import { render, screen } from '@testing-library/react'
import App from './App.jsx'

test('starts on the home page with the header', () => {
  render(<App />)
  expect(screen.getByRole('link', { name: 'BidStream' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Home' })).toBeInTheDocument()
})
