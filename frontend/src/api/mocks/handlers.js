import { delay, http, HttpResponse } from 'msw'
import { auctionCards } from './data.js'

export const handlers = [
  http.get('/api/v1/auctions/home', async () => {
    await delay()

    const live = auctionCards.filter((auction) => auction.status === 'live')

    return HttpResponse.json({
      live,
      endingSoon: live.toSorted((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt)),
      hot: live.toSorted((a, b) => b.bidCount - a.bidCount),
    })
  }),
]
