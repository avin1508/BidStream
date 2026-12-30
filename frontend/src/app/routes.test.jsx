import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from './routes.jsx'
import { store } from './store.js'

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  )
}

test.each([
  ['/', 'Home'],
  ['/auctions', 'Browse'],
  ['/auctions/1', 'Vintage HMT Watch, 1978'],
  ['/auctions/42', 'Auction not found'],
  ['/login', 'Log in'],
  ['/signup', 'Create your account'],
  ['/me/bids', 'My bids'],
  ['/me/watchlist', 'Watchlist'],
  ['/no-such-page', 'Page not found'],
])('%s shows "%s"', (path, title) => {
  renderAt(path)
  expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
})

test('the Browse link in the header opens the browse page', async () => {
  renderAt('/')
  await userEvent.click(screen.getByRole('link', { name: 'Browse' }))
  expect(await screen.findByRole('heading', { name: 'Browse' })).toBeInTheDocument()
})
