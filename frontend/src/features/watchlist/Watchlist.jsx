import { AuctionCard } from '../../components/auction/AuctionCard.jsx'
import { AUCTION_GRID_CLASSES } from '../../components/auction/auctionGrid.js'
import { AuctionGridSkeleton } from '../../components/auction/AuctionGridSkeleton.jsx'
import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { WatchButton } from './WatchButton.jsx'

// `unwatchedIds` stay on the page, so a wrong tap is easy to undo.
// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function Watchlist({ auctions = [], unwatchedIds = [], onToggleWatch, ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={auctions.length === 0}
      skeleton={<AuctionGridSkeleton count={4} />}
      empty={
        <EmptyState title="Your watchlist is empty">
          <p>Press Watch on an auction to find it here.</p>
          <ButtonLink to="/auctions" variant="secondary" className="mt-4">
            Browse auctions
          </ButtonLink>
        </EmptyState>
      }
    >
      <ul className={AUCTION_GRID_CLASSES}>
        {auctions.map((auction) => (
          <li key={auction.id} className="flex flex-col gap-2">
            <AuctionCard auction={auction} />
            <WatchButton
              title={auction.title}
              isWatching={!unwatchedIds.includes(auction.id)}
              onToggle={() => onToggleWatch(auction.id)}
            />
          </li>
        ))}
      </ul>
    </PagedList>
  )
}
