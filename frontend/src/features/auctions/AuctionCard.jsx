import { Link } from 'react-router'
import { Price } from '../../components/ui/Price.jsx'
import { describePrice } from './auctionPrice.js'
import { AuctionStatusBadge } from './AuctionStatusBadge.jsx'

// `auction` is an auctionCard from docs/API.md.
export function AuctionCard({ auction }) {
  const price = describePrice(auction)

  return (
    <Link
      to={`/auctions/${auction.id}`}
      className="overflow-hidden rounded-xl border border-border bg-surface hover:border-accent"
    >
      <div className="relative">
        <img src={auction.coverImageUrl} alt="" className="aspect-4/3 w-full object-cover" />
        <AuctionStatusBadge status={auction.status} className="absolute top-2 left-2" />
      </div>
      <div className="p-3">
        <h3 className="truncate font-semibold">{auction.title}</h3>
        <p className="mt-2 text-sm text-muted">{price.label}</p>
        <div className="flex items-baseline justify-between">
          <Price paise={price.paise} className="text-lg font-bold" />
          <span className="text-sm text-muted">
            {auction.bidCount} {auction.bidCount === 1 ? 'bid' : 'bids'}
          </span>
        </div>
      </div>
    </Link>
  )
}
