import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from './routes.jsx'

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

test.each([
  ['/', 'Home'],
  ['/auctions', 'Browse'],
  ['/auctions/42', 'Auction Room'],
  ['/no-such-page', 'Page not found'],
])('%s shows "%s"', (path, title) => {
  renderAt(path)
  expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
})

test('the auction room reads the id from the URL', () => {
  renderAt('/auctions/42')
  expect(screen.getByText('Auction id: 42')).toBeInTheDocument()
})

test('the Browse link in the header opens the browse page', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('link', { name: 'Browse' }))
  expect(await screen.findByRole('heading', { name: 'Browse' })).toBeInTheDocument()
})
