import { Skeleton } from '../ui/Skeleton.jsx'
import { AUCTION_GRID_CLASSES } from './auctionGrid.js'

export function AuctionGridSkeleton({ count }) {
  return (
    <div className={AUCTION_GRID_CLASSES}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-60" />
      ))}
    </div>
  )
}
