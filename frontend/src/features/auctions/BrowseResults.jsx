import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { AuctionCard } from './AuctionCard.jsx'
import { AUCTION_GRID_CLASSES } from './auctionGrid.js'

// `status` is 'loading', 'failed' or 'succeeded'.
export function BrowseResults({
  status,
  errorMessage,
  auctions,
  hasMore,
  onRetry,
  onLoadMore,
  onClearFilters,
}) {
  if (status === 'loading') {
    return (
      <div className={AUCTION_GRID_CLASSES}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <Skeleton key={n} className="h-60" />
        ))}
      </div>
    )
  }

  if (status === 'failed') return <ErrorState message={errorMessage} onRetry={onRetry} />

  if (auctions.length === 0) {
    return (
      <EmptyState title="No auctions found">
        <p>Try a different search or fewer filters.</p>
        <Button variant="secondary" className="mt-4" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    )
  }

  return (
    <>
      <div className={AUCTION_GRID_CLASSES}>
        {auctions.map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>
      {hasMore && (
        <div className="mt-6 text-center">
          <Button variant="secondary" onClick={onLoadMore}>
            Load more
          </Button>
        </div>
      )}
    </>
  )
}
