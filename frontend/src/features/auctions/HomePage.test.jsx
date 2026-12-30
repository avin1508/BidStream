import { configureStore } from '@reduxjs/toolkit'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { server } from '../../test/server.js'
import { auctionsReducer, HomePage } from './index.js'

function renderHome() {
  render(
    <Provider store={configureStore({ reducer: { auctions: auctionsReducer } })}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Provider>,
  )
}

test('shows the auctions, with the starting price when there are no bids', async () => {
  renderHome()

  const [watch] = await screen.findAllByRole('link', { name: /Vintage HMT Watch/ })
  expect(watch).toHaveAttribute('href', '/auctions/1')
  expect(within(watch).getByText('Current bid')).toBeInTheDocument()
  expect(within(watch).getByText('₹4,250')).toBeInTheDocument()

  const [desk] = screen.getAllByRole('link', { name: /Teak Writing Desk/ })
  expect(within(desk).getByText('Starting price')).toBeInTheDocument()
  expect(within(desk).getByText('₹8,000')).toBeInTheDocument()
})

test('shows an error and loads again on retry', async () => {
  const error = { code: 'INTERNAL', message: 'Server is down', requestId: 'r1' }
  server.use(
    http.get('/api/v1/auctions/home', () => HttpResponse.json({ error }, { status: 500 }), {
      once: true,
    }),
  )
  renderHome()

  expect(await screen.findByText('Server is down')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByRole('heading', { name: 'Live now' })).toBeInTheDocument()
  expect(screen.queryByText('Server is down')).not.toBeInTheDocument()
})
