import { request } from './client.js'

const fetchMock = vi.fn()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

test('returns the JSON body of a successful request', async () => {
  fetchMock.mockResolvedValue(Response.json({ live: [] }))

  await expect(request('/auctions/home')).resolves.toEqual({ live: [] })
  expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/auctions/home')
})

test('sends the body as JSON and keeps extra headers', async () => {
  fetchMock.mockResolvedValue(Response.json({}, { status: 201 }))

  await request('/auctions/1/bids', {
    method: 'POST',
    body: { amountPaise: 150000 },
    headers: { 'Idempotency-Key': 'abc' },
  })

  expect(fetchMock.mock.calls[0][1]).toEqual({
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'abc' },
    body: '{"amountPaise":150000}',
  })
})

test('returns null for 204 No Content', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

  await expect(request('/auth/logout', { method: 'POST' })).resolves.toBeNull()
})

test('throws the error described in API.md', async () => {
  const error = {
    code: 'BID_TOO_LOW',
    message: 'Someone bid ₹1,500 first.',
    details: { currentPricePaise: 150000, minNextBidPaise: 155000 },
    requestId: 'a1b2c3',
  }
  fetchMock.mockResolvedValue(Response.json({ error }, { status: 409 }))

  await expect(request('/auctions/1/bids')).rejects.toMatchObject({ status: 409, ...error })
})

test('handles an error response that is not JSON', async () => {
  fetchMock.mockResolvedValue(new Response('<h1>Bad Gateway</h1>', { status: 502 }))

  await expect(request('/auctions/home')).rejects.toMatchObject({
    status: 502,
    code: 'UNKNOWN_ERROR',
  })
})

test('reports a network failure', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

  await expect(request('/auctions/home')).rejects.toMatchObject({ code: 'NETWORK_ERROR' })
})
