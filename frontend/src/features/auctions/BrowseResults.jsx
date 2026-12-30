import { AuctionCard } from '../../components/auction/AuctionCard.jsx'
import { AUCTION_GRID_CLASSES } from '../../components/auction/auctionGrid.js'
import { AuctionGridSkeleton } from '../../components/auction/AuctionGridSkeleton.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'

// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function BrowseResults({ auctions = [], onClearFilters, ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={auctions.length === 0}
      skeleton={<AuctionGridSkeleton count={8} />}
      empty={
        <EmptyState title="No auctions found">
          <p>Try a different search or fewer filters.</p>
          <Button variant="secondary" className="mt-4" onClick={onClearFilters}>
            Clear filters
          </Button>
        </EmptyState>
      }
    >
      <div className={AUCTION_GRID_CLASSES}>
        {auctions.map((auction) => (
          <AuctionCard key={auction.id} auction={auction} />
        ))}
      </div>
    </PagedList>
  )
}
