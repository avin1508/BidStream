import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { MyBidsPage } from './index.js'
import { MyBids } from './MyBids.jsx'

function renderPage(search = '') {
  render(
    <MemoryRouter initialEntries={[`/me/bids${search}`]}>
      <MyBidsPage />
    </MemoryRouter>,
  )
}

test('starts on Leading, and a tab shows only its own bids', async () => {
  renderPage()
  expect(screen.getByRole('link', { name: 'Leading' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('heading', { name: 'Leather Travel Bag' })).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Won' }))
  expect(screen.getByRole('heading', { name: 'Antique Wall Clock' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Leather Travel Bag' })).not.toBeInTheDocument()
})

test('an outbid row shows both prices and a way back into the auction', () => {
  renderPage('?status=outbid')
  expect(screen.getByText('₹4,200')).toBeInTheDocument()
  expect(screen.getByText('₹4,250')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Bid again: Vintage HMT Watch, 1978' })).toHaveAttribute(
    'href',
    '/auctions/1',
  )
})

test('an empty tab points to Browse', () => {
  render(
    <MemoryRouter>
      <MyBids status="succeeded" items={[]} emptyTitle="No wins yet" />
    </MemoryRouter>,
  )
  expect(screen.getByText('No wins yet')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Browse auctions' })).toBeInTheDocument()
})
