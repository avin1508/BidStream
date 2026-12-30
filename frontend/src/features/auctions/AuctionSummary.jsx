import { Price } from '../../components/ui/Price.jsx'
import { describePrice } from '../../components/auction/auctionPrice.js'
import { AuctionStatusBadge } from '../../components/auction/AuctionStatusBadge.jsx'
import { Countdown } from './Countdown.jsx'

function describeBids({ status, bidCount, leaderName, winnerName }) {
  if (bidCount === 0) return status === 'unsold' ? 'Ended with no bids' : 'No bids yet'
  const count = `${bidCount} ${bidCount === 1 ? 'bid' : 'bids'}`
  if (winnerName) return `${count} · won by ${winnerName}`
  return status === 'live' ? `${count} · ${leaderName} leads` : count
}

export function AuctionSummary({ auction }) {
  const { status, title, viewerCount, cancelReason, startsAt, endsAt } = auction
  const price = describePrice(auction)

  return (
    <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <AuctionStatusBadge status={status} />
        {status === 'live' && (
          <p className="text-sm text-muted">{viewerCount.toLocaleString('en-IN')} watching</p>
        )}
      </div>

      <h1 className="text-2xl font-bold">{title}</h1>

      {status === 'cancelled' && (
        <p className="rounded-lg border border-danger p-3 text-sm">
          This auction was cancelled. {cancelReason}
        </p>
      )}

      <div>
        <p className="text-sm text-muted">{price.label}</p>
        <Price paise={price.paise} className="text-3xl font-bold" />
        <p className="mt-1 text-sm text-muted">{describeBids(auction)}</p>
      </div>

      {status === 'scheduled' && (
        <Countdown label="Starts in" until={startsAt} overText="Starting…" />
      )}
      {status === 'live' && <Countdown label="Ends in" until={endsAt} overText="Ending…" />}
    </div>
  )
}
