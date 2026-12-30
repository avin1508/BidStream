import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { Price } from '../../components/ui/Price.jsx'
import { selectAuctionById } from './auctionsSlice.js'

export function AuctionCard({ id }) {
  const auction = useSelector((state) => selectAuctionById(state, id))
  const hasBids = auction.currentPricePaise !== null

  return (
    <Link
      to={`/auctions/${id}`}
      className="overflow-hidden rounded-xl border border-border bg-surface hover:border-accent"
    >
      <img src={auction.coverImageUrl} alt="" className="aspect-4/3 w-full object-cover" />
      <div className="p-3">
        <h3 className="truncate font-semibold">{auction.title}</h3>
        <p className="mt-2 text-sm text-muted">{hasBids ? 'Current bid' : 'Starting price'}</p>
        <div className="flex items-baseline justify-between">
          <Price
            paise={hasBids ? auction.currentPricePaise : auction.startingPricePaise}
            className="text-lg font-bold"
          />
          <span className="text-sm text-muted">
            {auction.bidCount} {auction.bidCount === 1 ? 'bid' : 'bids'}
          </span>
        </div>
      </div>
    </Link>
  )
}
