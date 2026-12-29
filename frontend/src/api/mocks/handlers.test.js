import { setupServer } from 'msw/node'
import { request } from '../client.js'
import { handlers } from './handlers.js'

const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterAll(() => server.close())

test('GET /auctions/home returns the three lists from API.md', async () => {
  const home = await request('/auctions/home')

  expect(Object.keys(home)).toEqual(['live', 'endingSoon', 'hot'])
  expect(home.live.every((auction) => auction.status === 'live')).toBe(true)
  expect(home.endingSoon[0].title).toBe('Vintage HMT Watch, 1978')
  expect(home.hot[0].title).toBe('Signed Cricket Bat')
})

test('auction cards have exactly the fields in API.md', async () => {
  const { live } = await request('/auctions/home')

  for (const card of live) {
    expect(Object.keys(card).sort()).toEqual(
      [
        'id',
        'rev',
        'title',
        'coverImageUrl',
        'category',
        'startingPricePaise',
        'currentPricePaise',
        'bidCount',
        'status',
        'startsAt',
        'endsAt',
      ].sort(),
    )
  }
})
