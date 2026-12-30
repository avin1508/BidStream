import { Link } from 'react-router'
import { describePrice } from '../../components/auction/auctionPrice.js'
import { Button } from '../../components/ui/Button.jsx'
import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { Price } from '../../components/ui/Price.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { formatDateTime } from '../../utils/time.js'

function describeTiming({ status, startsAt, endsAt, winnerName }) {
  if (status === 'scheduled') return `Starts ${formatDateTime(startsAt)}`
  if (status === 'live') return `Ends ${formatDateTime(endsAt)}`
  return winnerName ? `Won by ${winnerName}` : null
}

function SellerAuctionRow({ auction, onCancel }) {
  const price = describePrice(auction)

  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface p-4">
      <img src={auction.coverImageUrl} alt="" className="aspect-4/3 w-24 rounded-lg object-cover" />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold">
          <Link to={`/auctions/${auction.id}`} className="hover:text-accent">
            {auction.title}
          </Link>
        </h2>
        <p className="text-sm text-muted">{describeTiming(auction)}</p>
      </div>
      <div className="text-right">
        <p className="text-sm text-muted">{price.label}</p>
        <Price paise={price.paise} className="font-semibold" />
        <p className="text-sm text-muted">
          {auction.bidCount} {auction.bidCount === 1 ? 'bid' : 'bids'}
        </p>
      </div>
      {/* A seller can cancel only before the start (F6 in docs/REQUIREMENTS.md). */}
      {auction.status === 'scheduled' && (
        <Button variant="secondary" onClick={() => onCancel(auction)}>
          Cancel
          <span className="sr-only">: {auction.title}</span>
        </Button>
      )}
    </li>
  )
}

// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function SellerAuctionList({ auctions = [], onCancel, ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={auctions.length === 0}
      skeleton={<Skeleton className="h-48" />}
      empty={
        <EmptyState title="No auctions here">
          <ButtonLink to="/sell/new" variant="secondary">
            Sell an item
          </ButtonLink>
        </EmptyState>
      }
    >
      <ul className="space-y-3">
        {auctions.map((auction) => (
          <SellerAuctionRow key={auction.id} auction={auction} onCancel={onCancel} />
        ))}
      </ul>
    </PagedList>
  )
}
