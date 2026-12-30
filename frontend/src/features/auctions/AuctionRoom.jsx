import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { AuctionDetails } from './AuctionDetails.jsx'
import { AuctionSummary } from './AuctionSummary.jsx'
import { BidHistory } from './BidHistory.jsx'
import { ImageGallery } from './ImageGallery.jsx'

const LAYOUT_CLASSES = 'grid gap-8 lg:grid-cols-[3fr_2fr]'

// `status` is the state of the request: 'loading', 'failed' or 'succeeded'.
// `bidPanel` is an element, so its props do not pass through here.
export function AuctionRoom({
  status,
  errorMessage,
  onRetry,
  auction,
  bidPanel,
  bids,
  hasMoreBids,
  onLoadMoreBids,
}) {
  if (status === 'loading') {
    return (
      <div className={LAYOUT_CLASSES}>
        <Skeleton className="aspect-4/3" />
        <Skeleton className="h-80" />
      </div>
    )
  }

  if (status === 'failed') return <ErrorState message={errorMessage} onRetry={onRetry} />

  // On phones this order stacks as photos, summary, bid panel, details, bids.
  return (
    <div className={`${LAYOUT_CLASSES} items-start`}>
      <ImageGallery images={auction.images} title={auction.title} />
      <div className="space-y-4">
        <AuctionSummary auction={auction} />
        {bidPanel}
      </div>
      <AuctionDetails auction={auction} />
      <BidHistory bids={bids} hasMore={hasMoreBids} onLoadMore={onLoadMoreBids} />
    </div>
  )
}
