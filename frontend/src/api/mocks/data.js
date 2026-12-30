const MINUTE_MS = 60 * 1000
const pageOpenedAt = Date.now()

export function minutesFromNow(minutes) {
  return new Date(pageOpenedAt + minutes * MINUTE_MS).toISOString()
}

export function coverImage(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#1f2937"/><text x="200" y="190" font-size="120" text-anchor="middle">${emoji}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

// Shape: auctionCard in docs/API.md
export const auctionCards = [
  {
    id: '1',
    rev: 24,
    title: 'Vintage HMT Watch, 1978',
    coverImageUrl: coverImage('⌚'),
    category: 'collectibles',
    startingPricePaise: 200000,
    currentPricePaise: 425000,
    bidCount: 23,
    status: 'live',
    startsAt: minutesFromNow(-120),
    endsAt: minutesFromNow(3),
  },
  {
    id: '2',
    rev: 42,
    title: 'Signed Cricket Bat',
    coverImageUrl: coverImage('🏏'),
    category: 'sports',
    startingPricePaise: 500000,
    currentPricePaise: 1850000,
    bidCount: 41,
    status: 'live',
    startsAt: minutesFromNow(-300),
    endsAt: minutesFromNow(45),
  },
  {
    id: '3',
    rev: 1,
    title: 'Teak Writing Desk',
    coverImageUrl: coverImage('🪑'),
    category: 'home',
    startingPricePaise: 800000,
    currentPricePaise: null,
    bidCount: 0,
    status: 'live',
    startsAt: minutesFromNow(-10),
    endsAt: minutesFromNow(1440),
  },
  {
    id: '4',
    rev: 10,
    title: 'Film Camera with 50mm Lens',
    coverImageUrl: coverImage('📷'),
    category: 'electronics',
    startingPricePaise: 300000,
    currentPricePaise: 620050,
    bidCount: 9,
    status: 'live',
    startsAt: minutesFromNow(-600),
    endsAt: minutesFromNow(12),
  },
  {
    id: '5',
    rev: 0,
    title: 'Handwoven Silk Saree',
    coverImageUrl: coverImage('🥻'),
    category: 'fashion',
    startingPricePaise: 1000000,
    currentPricePaise: null,
    bidCount: 0,
    status: 'scheduled',
    startsAt: minutesFromNow(60),
    endsAt: minutesFromNow(1500),
  },
]
