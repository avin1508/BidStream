const ENDED_STATUSES = ['ended', 'settled', 'unsold']

const COMPARE = {
  ending_soon: (a, b) => a.endsAt.localeCompare(b.endsAt),
  newest: (a, b) => b.startsAt.localeCompare(a.startsAt),
  most_bids: (a, b) => b.bidCount - a.bidCount,
}

// Does what the server will do for GET /auctions (docs/API.md).
export function filterAuctions(auctions, filters) {
  const { status, category, sort, q, minPricePaise, maxPricePaise } = filters
  const statuses = status === 'ended' ? ENDED_STATUSES : [status]

  return auctions
    .filter((auction) => {
      const pricePaise = auction.currentPricePaise ?? auction.startingPricePaise
      return (
        statuses.includes(auction.status) &&
        (!category || auction.category === category) &&
        auction.title.toLowerCase().includes(q.toLowerCase()) &&
        (minPricePaise === null || pricePaise >= minPricePaise) &&
        (maxPricePaise === null || pricePaise <= maxPricePaise)
      )
    })
    .sort(COMPARE[sort])
}
