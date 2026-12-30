import { Button } from '../../components/ui/Button.jsx'
import { Price } from '../../components/ui/Price.jsx'
import { useNow } from '../../hooks/useNow.js'
import { formatTimeAgo } from '../../utils/time.js'

// `bids` are newest first.
export function BidHistory({ bids, hasMore, onLoadMore }) {
  const now = useNow()

  return (
    <section aria-labelledby="bids-heading">
      <h2 id="bids-heading" className="text-lg font-semibold">
        Bid history
      </h2>
      {bids.length === 0 ? (
        <p className="mt-3 text-muted">No bids yet.</p>
      ) : (
        <ol className="mt-3 divide-y divide-border">
          {bids.map((bid) => (
            <li key={bid.id} className="flex items-baseline gap-3 py-2">
              <span className="w-10 text-sm text-muted">#{bid.seq}</span>
              <span className="flex-1 truncate">{bid.bidderName}</span>
              <Price paise={bid.amountPaise} className="font-semibold" />
              <span className="w-16 text-right text-sm text-muted">
                {formatTimeAgo(now - new Date(bid.createdAt).getTime())}
              </span>
            </li>
          ))}
        </ol>
      )}
      {hasMore && (
        <Button variant="secondary" className="mt-3 w-full" onClick={onLoadMore}>
          Show older bids
        </Button>
      )}
    </section>
  )
}
