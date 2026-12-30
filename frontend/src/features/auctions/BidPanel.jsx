import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { Price } from '../../components/ui/Price.jsx'
import { BidForm } from './BidForm.jsx'

function Panel({ children }) {
  return (
    <section
      aria-label="Place a bid"
      className="space-y-4 rounded-xl border border-border bg-surface p-5"
    >
      {children}
    </section>
  )
}

// Decides what this person can do with this auction. `user` is null for a guest.
// `onPlaceBid(amountPaise)` returns a promise that rejects with an ApiError.
export function BidPanel({ auction, user, wallet, onPlaceBid, watchButton }) {
  const { status, isWinner, isLeading, finalPricePaise, minNextBidPaise } = auction

  if (isWinner) {
    return (
      <Panel>
        <p className="font-semibold text-accent">
          You won for <Price paise={finalPricePaise} />.
        </p>
        {status === 'settled' && <p className="text-sm">Paid from your held balance.</p>}
      </Panel>
    )
  }

  if (status !== 'live' && status !== 'scheduled') return null

  if (!user) {
    return (
      <Panel>
        <ButtonLink to="/login" className="w-full">
          Log in to bid
        </ButtonLink>
      </Panel>
    )
  }

  if (auction.seller.id === user.id) {
    return (
      <Panel>
        <p>This is your auction, so you can&apos;t bid on it.</p>
      </Panel>
    )
  }

  if (status === 'scheduled') {
    return (
      <Panel>
        <p>Bidding opens when the auction starts. Watch it to find it again quickly.</p>
        {watchButton}
      </Panel>
    )
  }

  return (
    <Panel>
      {isLeading && (
        <p className="rounded-lg border border-accent p-3 font-semibold text-accent">
          ✓ You&apos;re the highest bidder
        </p>
      )}
      <BidForm
        minNextBidPaise={minNextBidPaise}
        minIncrementPaise={auction.minIncrementPaise}
        disabled={isLeading}
        onPlaceBid={onPlaceBid}
      />
      <p className="text-sm text-muted">
        Available <Price paise={wallet.availablePaise} /> · Held <Price paise={wallet.heldPaise} />
      </p>
      {watchButton}
    </Panel>
  )
}
