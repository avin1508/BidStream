import { Link } from 'react-router'
import { Button } from '../../components/ui/Button.jsx'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { Price } from '../../components/ui/Price.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'

function Balance({ label, paise, note, children }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <Price paise={paise} className="text-3xl font-bold" />
      <p className="mt-1 text-sm text-muted">{note}</p>
      {children}
    </div>
  )
}

// `wallet` is the response of GET /wallet: { availablePaise, heldPaise, holds }.
export function WalletOverview({ status, errorMessage, onRetry, wallet, onAddMoney }) {
  if (status === 'loading') return <Skeleton className="h-40" />
  if (status === 'failed') return <ErrorState message={errorMessage} onRetry={onRetry} />

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Balance label="Available" paise={wallet.availablePaise} note="You can bid with this.">
          <Button className="mt-4" onClick={onAddMoney}>
            Add money
          </Button>
        </Balance>
        <Balance
          label="Held"
          paise={wallet.heldPaise}
          note="Locked for bids you are leading. It comes back if someone outbids you."
        />
      </div>

      {wallet.holds.length > 0 && (
        <section aria-labelledby="holds-heading" className="mt-8">
          <h2 id="holds-heading" className="text-lg font-semibold">
            Held for
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {wallet.holds.map(({ auction, amountPaise }) => (
              <li key={auction.id} className="flex justify-between gap-4 py-3">
                <Link to={`/auctions/${auction.id}`} className="truncate hover:text-accent">
                  {auction.title}
                </Link>
                <Price paise={amountPaise} className="font-semibold" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
