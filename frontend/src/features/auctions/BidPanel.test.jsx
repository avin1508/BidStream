import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ApiError } from '../../api/client.js'
import { BidPanel } from './BidPanel.jsx'

const liveAuction = {
  status: 'live',
  seller: { id: 'u2', name: 'Meera' },
  minIncrementPaise: 5000,
  minNextBidPaise: 430000,
  finalPricePaise: null,
  isLeading: false,
  isWinner: false,
}

function panel({ auction, ...props } = {}) {
  return (
    <MemoryRouter>
      <BidPanel
        auction={{ ...liveAuction, ...auction }}
        user={{ id: 'u1' }}
        wallet={{ availablePaise: 1200000, heldPaise: 0 }}
        onPlaceBid={async () => {}}
        {...props}
      />
    </MemoryRouter>
  )
}

const amountBox = () => screen.getByLabelText('Your bid (₹)')
const bidButton = () => screen.getByRole('button', { name: 'Place bid' })
const rejectWith = (code, message, details) =>
  vi.fn().mockRejectedValue(new ApiError({ code, message, details }))

test('starts at the minimum bid and sends paise', async () => {
  const onPlaceBid = vi.fn().mockResolvedValue()
  render(panel({ onPlaceBid }))
  expect(amountBox()).toHaveValue('4300')

  await userEvent.click(screen.getByRole('button', { name: '+₹500' }))
  await userEvent.click(bidButton())
  expect(onPlaceBid).toHaveBeenCalledWith(480000)
})

test('refuses an amount below the minimum without calling the server', async () => {
  const onPlaceBid = vi.fn()
  render(panel({ onPlaceBid }))
  await userEvent.clear(amountBox())
  await userEvent.type(amountBox(), '100')
  await userEvent.click(bidButton())

  expect(screen.getByRole('alert')).toHaveTextContent('The minimum bid is ₹4,300')
  expect(onPlaceBid).not.toHaveBeenCalled()
})

test('locks everything while the bid is being placed', async () => {
  render(panel({ onPlaceBid: () => new Promise(() => {}) }))
  await userEvent.click(bidButton())

  expect(screen.getByRole('button', { name: 'Placing…' })).toBeDisabled()
  expect(amountBox()).toBeDisabled()
})

test('after a lost race it shows why and moves to the new minimum', async () => {
  const details = { currentPricePaise: 430000, minNextBidPaise: 435000 }
  render(panel({ onPlaceBid: rejectWith('BID_TOO_LOW', 'Someone was first.', details) }))
  await userEvent.click(bidButton())

  expect(await screen.findByRole('alert')).toHaveTextContent('Someone was first.')
  expect(amountBox()).toHaveValue('4350')
})

test('offers Add money when the balance is too low', async () => {
  render(panel({ onPlaceBid: rejectWith('INSUFFICIENT_FUNDS', 'Not enough money.', {}) }))
  await userEvent.click(bidButton())
  expect(await screen.findByRole('link', { name: 'Add money' })).toHaveAttribute('href', '/wallet')
})

test('a rate limit blocks the button until the wait is over', async () => {
  vi.useFakeTimers()
  render(panel({ onPlaceBid: rejectWith('RATE_LIMITED', 'Slow down', { retryAfterSeconds: 2 }) }))
  await act(async () => fireEvent.click(bidButton()))
  expect(screen.getByText('Slow down, try again in 2s')).toBeInTheDocument()
  expect(bidButton()).toBeDisabled()

  act(() => vi.advanceTimersByTime(1000))
  act(() => vi.advanceTimersByTime(1000))
  expect(bidButton()).toBeEnabled()
  vi.useRealTimers()
})

test('a new minimum replaces a lower amount, but keeps a higher one', async () => {
  const { rerender } = render(panel())
  rerender(panel({ auction: { minNextBidPaise: 440000 } }))
  expect(amountBox()).toHaveValue('4400')

  await userEvent.clear(amountBox())
  await userEvent.type(amountBox(), '9000')
  rerender(panel({ auction: { minNextBidPaise: 450000 } }))
  expect(amountBox()).toHaveValue('9000')
})

test('a guest is asked to log in', () => {
  render(panel({ user: null }))
  expect(screen.getByRole('link', { name: 'Log in to bid' })).toHaveAttribute('href', '/login')
  expect(screen.queryByRole('button', { name: 'Place bid' })).not.toBeInTheDocument()
})

test.each([
  ['the seller', { seller: { id: 'u1' } }, /This is your auction/],
  ['a scheduled auction', { status: 'scheduled' }, /Bidding opens when/],
  ['the winner', { status: 'settled', isWinner: true, finalPricePaise: 450000 }, /Paid from/],
])('%s sees a message instead of the form', (_, auction, text) => {
  render(panel({ auction }))
  expect(screen.getByText(text)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Place bid' })).not.toBeInTheDocument()
})
