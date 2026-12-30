import { describeNotification } from './describeNotification.js'

const data = { auctionId: '1', title: 'HMT Watch', pricePaise: 425000, amountPaise: 50000 }

test.each([
  ['outbid', 'You were outbid on HMT Watch. The price is now ₹4,250.', '/auctions/1'],
  ['ending_soon', 'HMT Watch is ending soon.', '/auctions/1'],
  ['won', 'You won HMT Watch for ₹4,250.', '/auctions/1'],
  ['lost', 'HMT Watch went to someone else for ₹4,250.', '/auctions/1'],
  ['sold', 'Your HMT Watch sold for ₹4,250.', '/auctions/1'],
  ['topup', '₹500 was added to your wallet.', '/wallet'],
  ['a_new_type', 'You have a new notification.', '/notifications'],
])('describes %s', (type, text, to) => {
  expect(describeNotification({ type, data })).toEqual({ text, to })
})
