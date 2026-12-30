import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router'
import { store } from '../../app/store.js'
import { AuctionRoom } from './AuctionRoom.jsx'
import { AuctionRoomPage } from './index.js'

function renderRoom(id, user = { id: 'u1' }) {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/auctions/${id}`]}>
        <Routes>
          <Route element={<Outlet context={{ user }} />}>
            <Route path="/auctions/:id" element={<AuctionRoomPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

test('a live auction shows the current bid, the leader and the countdown', () => {
  renderRoom('1')
  expect(screen.getByText('Current bid')).toBeInTheDocument()
  expect(screen.getByText('23 bids · Ri***a leads')).toBeInTheDocument()
  expect(screen.getByText('Ends in')).toBeInTheDocument()
})

test.each([
  ['no bids yet', '3', ['Starting price', 'No bids yet', 'Ends in']],
  ['scheduled', '5', ['Starting price', 'Starts in']],
  ['settled', '14', ['Final price', '31 bids · won by Ri***a']],
  ['unsold', '15', ['Starting price', 'Ended with no bids']],
  ['cancelled', '16', [/This auction was cancelled\. The seller reported/]],
])('a %s auction explains its state', (_, id, texts) => {
  renderRoom(id)
  texts.forEach((text) => expect(screen.getByText(text)).toBeInTheDocument())
})

test('an auction that is over has no countdown', () => {
  renderRoom('14')
  expect(screen.queryByRole('timer')).not.toBeInTheDocument()
})

test('shows older bids on request', async () => {
  renderRoom('1')
  const history = screen.getByRole('region', { name: 'Bid history' })
  expect(within(history).getAllByRole('listitem')).toHaveLength(10)

  await userEvent.click(screen.getByRole('button', { name: 'Show older bids' }))
  expect(within(history).getAllByRole('listitem')).toHaveLength(20)
})

test('a thumbnail changes the main photo', async () => {
  renderRoom('1')
  await userEvent.click(screen.getByRole('button', { name: 'Show photo 2' }))
  expect(screen.getByAltText('Vintage HMT Watch, 1978, photo 2 of 3')).toBeInTheDocument()
})

test('a failed load shows the message and a retry button', async () => {
  const onRetry = vi.fn()
  render(<AuctionRoom status="failed" errorMessage="Server is down" onRetry={onRetry} />)
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(onRetry).toHaveBeenCalledTimes(1)
})

test('an accepted bid raises the price and makes me the leader', async () => {
  renderRoom('1')
  await userEvent.click(screen.getByRole('button', { name: 'Place bid' }))

  expect(await screen.findByText("✓ You're the highest bidder")).toBeInTheDocument()
  expect(screen.getByText('24 bids · Ra***l leads')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Place bid' })).toBeDisabled()
})

test('Watch switches on and off', async () => {
  renderRoom('1')
  await userEvent.click(screen.getByRole('button', { name: '♡ Watch' }))
  await userEvent.click(screen.getByRole('button', { name: '♥ Watching' }))
  expect(screen.getByRole('button', { name: '♡ Watch' })).toBeInTheDocument()
})
