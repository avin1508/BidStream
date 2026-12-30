import { formatPaise } from '../../utils/money.js'

// What to say for a notification, and where a click goes.
export function describeNotification({ type, data }) {
  const auctionUrl = `/auctions/${data.auctionId}`

  switch (type) {
    case 'outbid':
      return {
        text: `You were outbid on ${data.title}. The price is now ${formatPaise(data.pricePaise)}.`,
        to: auctionUrl,
      }
    case 'ending_soon':
      return { text: `${data.title} is ending soon.`, to: auctionUrl }
    case 'won':
      return { text: `You won ${data.title} for ${formatPaise(data.pricePaise)}.`, to: auctionUrl }
    case 'lost':
      return {
        text: `${data.title} went to someone else for ${formatPaise(data.pricePaise)}.`,
        to: auctionUrl,
      }
    case 'sold':
      return {
        text: `Your ${data.title} sold for ${formatPaise(data.pricePaise)}.`,
        to: auctionUrl,
      }
    case 'topup':
      return { text: `${formatPaise(data.amountPaise)} was added to your wallet.`, to: '/wallet' }
    default:
      // An open tab can be older than the server and not know a new type.
      return { text: 'You have a new notification.', to: '/notifications' }
  }
}
