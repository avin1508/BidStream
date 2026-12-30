import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { WatchlistPage } from './index.js'
import { Watchlist } from './Watchlist.jsx'

test('an unwatched auction stays on the page, so it can be watched again', async () => {
  render(<WatchlistPage />, { wrapper: MemoryRouter })

  await userEvent.click(screen.getByRole('button', { name: '♥ Watching: Road Bicycle' }))
  await userEvent.click(screen.getByRole('button', { name: '♡ Watch: Road Bicycle' }))

  expect(screen.getByRole('button', { name: '♥ Watching: Road Bicycle' })).toBeInTheDocument()
})

test('an empty watchlist explains how to fill it', () => {
  render(<Watchlist status="succeeded" auctions={[]} />, { wrapper: MemoryRouter })
  expect(screen.getByText('Your watchlist is empty')).toBeInTheDocument()
})
