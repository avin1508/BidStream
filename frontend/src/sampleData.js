import { auctionCards, coverImage, minutesFromNow } from './api/mocks/data.js'

// Sample data for the UI phase, in the docs/API.md shapes. Deleted when the slices and API calls land.
export const sampleUser = {
  id: 'u1',
  name: 'Rahul Verma',
  email: 'rahul@example.com',
  role: 'admin',
  avatarUrl: null,
}

function sampleCard({ emoji, startsIn, endsIn, ...card }) {
  return {
    rev: card.bidCount + 1,
    coverImageUrl: coverImage(emoji),
    startsAt: minutesFromNow(startsIn),
    endsAt: minutesFromNow(endsIn),
    ...card,
  }
}

// prettier-ignore
export const sampleAuctions = [
  ...auctionCards,
  sampleCard({ id: '6', title: 'Acoustic Guitar', emoji: '🎸', category: 'other', startingPricePaise: 400000, currentPricePaise: 710000, bidCount: 14, status: 'live', startsIn: -200, endsIn: 25 }),
  sampleCard({ id: '7', title: 'Leather Travel Bag', emoji: '👜', category: 'fashion', startingPricePaise: 150000, currentPricePaise: 230000, bidCount: 6, status: 'live', startsIn: -90, endsIn: 80 }),
  sampleCard({ id: '8', title: 'Mechanical Keyboard', emoji: '⌨️', category: 'electronics', startingPricePaise: 250000, currentPricePaise: 480000, bidCount: 17, status: 'live', startsIn: -400, endsIn: 130 }),
  sampleCard({ id: '9', title: 'Brass Table Lamp', emoji: '💡', category: 'home', startingPricePaise: 90000, currentPricePaise: null, bidCount: 0, status: 'live', startsIn: -5, endsIn: 700 }),
  sampleCard({ id: '10', title: 'Old Coin Set, 1950s', emoji: '🪙', category: 'collectibles', startingPricePaise: 120000, currentPricePaise: 365000, bidCount: 19, status: 'live', startsIn: -240, endsIn: 200 }),
  sampleCard({ id: '11', title: 'Carrom Board', emoji: '🎯', category: 'sports', startingPricePaise: 180000, currentPricePaise: 200000, bidCount: 1, status: 'live', startsIn: -30, endsIn: 300 }),
  sampleCard({ id: '12', title: 'Road Bicycle', emoji: '🚲', category: 'sports', startingPricePaise: 1200000, currentPricePaise: 2150000, bidCount: 28, status: 'live', startsIn: -500, endsIn: 400 }),
  sampleCard({ id: '13', title: 'Vinyl Record Player', emoji: '🎵', category: 'electronics', startingPricePaise: 600000, currentPricePaise: null, bidCount: 0, status: 'scheduled', startsIn: 180, endsIn: 1600 }),
  sampleCard({ id: '14', title: 'Antique Wall Clock', emoji: '🕰️', category: 'collectibles', startingPricePaise: 300000, currentPricePaise: 890000, bidCount: 31, status: 'settled', startsIn: -3000, endsIn: -1500 }),
  sampleCard({ id: '15', title: 'Ceramic Vase', emoji: '🏺', category: 'home', startingPricePaise: 200000, currentPricePaise: null, bidCount: 0, status: 'unsold', startsIn: -2800, endsIn: -1400 }),
  sampleCard({ id: '16', title: 'Marble Chess Set', emoji: '♟️', category: 'other', startingPricePaise: 250000, currentPricePaise: 340000, bidCount: 5, status: 'cancelled', startsIn: -200, endsIn: 100 }),
  sampleCard({ id: '19', title: 'Sitar', emoji: '🪕', category: 'other', startingPricePaise: 700000, currentPricePaise: 950000, bidCount: 8, status: 'live', startsIn: -300, endsIn: 500 }),
  sampleCard({ id: '20', title: 'Pashmina Shawl', emoji: '🧣', category: 'fashion', startingPricePaise: 450000, currentPricePaise: null, bidCount: 0, status: 'scheduled', startsIn: 240, endsIn: 1700 }),
  sampleCard({ id: '18', title: 'Study Lamp', emoji: '💡', category: 'home', startingPricePaise: 40000, currentPricePaise: 75000, bidCount: 7, status: 'settled', startsIn: -5000, endsIn: -3000 }),
  sampleCard({ id: '17', title: 'Tennis Racket', emoji: '🎾', category: 'sports', startingPricePaise: 100000, currentPricePaise: 260000, bidCount: 12, status: 'settled', startsIn: -4000, endsIn: -2000 }),
]

// Rahul (sampleUser) sells these.
const MY_AUCTION_IDS = ['15', '18', '19', '20']

const MIN_INCREMENT_PAISE = 5000
const SAMPLE_BIDDERS = ['Ri***a', 'Ka***r', 'Pr***a', 'Am***t']

// Shape: `auction` in docs/API.md. Returns undefined for an unknown id.
export function getSampleAuction(id) {
  const card = sampleAuctions.find((auction) => auction.id === id)
  if (!card) return undefined

  const { currentPricePaise, startingPricePaise, status } = card
  const hasBids = currentPricePaise !== null
  const isOver = status === 'ended' || status === 'settled'

  return {
    ...card,
    description:
      'Well looked after and kept indoors. The photos show the exact item you will get.\n\nPlease check every photo before you bid.',
    images: [
      { publicId: `${id}-1`, url: card.coverImageUrl, width: 400, height: 300 },
      { publicId: `${id}-2`, url: coverImage('🔍'), width: 400, height: 300 },
      { publicId: `${id}-3`, url: coverImage('📦'), width: 400, height: 300 },
    ],
    condition: 'good',
    seller: MY_AUCTION_IDS.includes(id)
      ? { id: sampleUser.id, name: sampleUser.name }
      : { id: 'u2', name: 'Meera Shah' },
    minIncrementPaise: MIN_INCREMENT_PAISE,
    minNextBidPaise: hasBids ? currentPricePaise + MIN_INCREMENT_PAISE : startingPricePaise,
    leaderName: hasBids ? SAMPLE_BIDDERS[0] : null,
    seq: card.bidCount,
    winnerName: isOver ? SAMPLE_BIDDERS[0] : null,
    finalPricePaise: isOver ? currentPricePaise : null,
    cancelReason: status === 'cancelled' ? 'The seller reported that the item is damaged.' : null,
    viewerCount: status === 'live' ? 1284 : 0,
    isLeading: false,
    isWinner: false,
    isWatching: false,
    myHoldPaise: 0,
  }
}

// Shape: `bid` in docs/API.md, newest first.
export function getSampleBids(id) {
  const { bidCount, currentPricePaise, status, endsAt } = getSampleAuction(id)
  const newestAt = status === 'live' ? Date.now() - 2000 : new Date(endsAt).getTime()

  return Array.from({ length: bidCount }, (_, i) => ({
    id: `${id}-bid-${bidCount - i}`,
    seq: bidCount - i,
    amountPaise: currentPricePaise - i * MIN_INCREMENT_PAISE,
    bidderName: SAMPLE_BIDDERS[i % SAMPLE_BIDDERS.length],
    source: 'manual',
    createdAt: new Date(newestAt - i * 25_000).toISOString(),
  }))
}

const pickAuction = (id) => sampleAuctions.find((auction) => auction.id === id)

// Shape: items of GET /me/bids in docs/API.md
export const sampleMyBids = [
  { auction: pickAuction('7'), myTopBidPaise: 230000, state: 'leading' },
  { auction: pickAuction('1'), myTopBidPaise: 420000, state: 'outbid' },
  { auction: pickAuction('8'), myTopBidPaise: 450000, state: 'outbid' },
  { auction: pickAuction('14'), myTopBidPaise: 890000, state: 'won' },
  { auction: pickAuction('17'), myTopBidPaise: 240000, state: 'lost' },
]

export const sampleWatchlist = ['1', '5', '12', '14'].map(pickAuction)

// Shape: GET /wallet in docs/API.md
export const sampleWallet = {
  availablePaise: 1200000,
  heldPaise: 230000,
  holds: [{ auction: pickAuction('7'), amountPaise: 230000 }],
}

// Shape: items of GET /wallet/transactions, newest first. `amountPaise` is signed.
// prettier-ignore
export const sampleTransactions = [
  { id: 't6', type: 'hold', amountPaise: -230000, balanceAfterPaise: 1200000, ref: { kind: 'bid', id: 'b9' }, title: 'Leather Travel Bag', createdAt: minutesFromNow(-40) },
  { id: 't5', type: 'release', amountPaise: 420000, balanceAfterPaise: 1430000, ref: { kind: 'bid', id: 'b8' }, title: 'Vintage HMT Watch, 1978', createdAt: minutesFromNow(-55) },
  { id: 't4', type: 'hold', amountPaise: -420000, balanceAfterPaise: 1010000, ref: { kind: 'bid', id: 'b8' }, title: 'Vintage HMT Watch, 1978', createdAt: minutesFromNow(-60) },
  { id: 't3', type: 'capture', amountPaise: -890000, balanceAfterPaise: 1430000, ref: { kind: 'auction', id: '14' }, title: 'Antique Wall Clock', createdAt: minutesFromNow(-1500) },
  { id: 't2', type: 'hold', amountPaise: -890000, balanceAfterPaise: 1430000, ref: { kind: 'bid', id: 'b7' }, title: 'Antique Wall Clock', createdAt: minutesFromNow(-1600) },
  { id: 't1', type: 'topup', amountPaise: 2320000, balanceAfterPaise: 2320000, ref: { kind: 'payment', id: 'p1' }, title: null, createdAt: minutesFromNow(-4000) },
]

// Shape: `notification` in docs/API.md, newest first
// prettier-ignore
export const sampleNotifications = [
  { id: 'n1', type: 'outbid', data: { auctionId: '1', title: 'Vintage HMT Watch, 1978', pricePaise: 425000 }, readAt: null, createdAt: minutesFromNow(-1) },
  { id: 'n2', type: 'ending_soon', data: { auctionId: '1', title: 'Vintage HMT Watch, 1978' }, readAt: null, createdAt: minutesFromNow(-2) },
  { id: 'n4', type: 'won', data: { auctionId: '14', title: 'Antique Wall Clock', pricePaise: 890000 }, readAt: minutesFromNow(-1400), createdAt: minutesFromNow(-1500) },
  { id: 'n5', type: 'lost', data: { auctionId: '17', title: 'Tennis Racket', pricePaise: 260000 }, readAt: minutesFromNow(-1900), createdAt: minutesFromNow(-2000) },
  { id: 'n6', type: 'sold', data: { auctionId: '18', title: 'Study Lamp', pricePaise: 75000 }, readAt: minutesFromNow(-2900), createdAt: minutesFromNow(-3000) },
  { id: 'n3', type: 'topup', data: { amountPaise: 2320000 }, readAt: null, createdAt: minutesFromNow(-4000) },
]

// Shape: GET /seller/summary in docs/API.md. Earnings are after the 5% platform fee.
export const sampleSellerSummary = {
  liveCount: 1,
  scheduledCount: 1,
  soldCount: 1,
  earningsPaise: 71250,
}

// Shape: items of GET /seller/auctions
export const sampleSellerAuctions = MY_AUCTION_IDS.map((id) => {
  const { winnerName, finalPricePaise } = getSampleAuction(id)
  return { ...pickAuction(id), winnerName, finalPricePaise }
})

// Shape: GET /admin/overview in docs/API.md
export const sampleAdminOverview = {
  liveAuctions: 12,
  bidsPerMinute: 340,
  sockets: 1284,
  queues: [
    { name: 'auction-lifecycle', waiting: 14, active: 1, failed: 0 },
    { name: 'settlement', waiting: 0, active: 1, failed: 0 },
    { name: 'notifications', waiting: 32, active: 5, failed: 0 },
    { name: 'email', waiting: 8, active: 2, failed: 3 },
  ],
}

// Shape: `user` in docs/API.md plus `status`
export const sampleAdminUsers = [
  { ...sampleUser, status: 'active' },
  {
    id: 'u2',
    name: 'Meera Shah',
    email: 'meera@example.com',
    role: 'user',
    avatarUrl: null,
    status: 'active',
  },
  {
    id: 'u3',
    name: 'Karan Kumar',
    email: 'karan@example.com',
    role: 'user',
    avatarUrl: null,
    status: 'active',
  },
  {
    id: 'u4',
    name: 'Amit Bhatt',
    email: 'amit@example.com',
    role: 'user',
    avatarUrl: null,
    status: 'banned',
  },
]
