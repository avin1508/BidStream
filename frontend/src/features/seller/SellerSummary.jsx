import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { formatPaise } from '../../utils/money.js'

// `summary` is the response of GET /seller/summary.
export function SellerSummary({ status, errorMessage, onRetry, summary }) {
  if (status === 'loading') return <Skeleton className="h-24" />
  if (status === 'failed') return <ErrorState message={errorMessage} onRetry={onRetry} />

  const numbers = [
    ['Live', summary.liveCount],
    ['Upcoming', summary.scheduledCount],
    ['Sold', summary.soldCount],
    ['Earnings', formatPaise(summary.earningsPaise)],
  ]

  return (
    <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {numbers.map(([label, value]) => (
        <div key={label} className="rounded-xl border border-border bg-surface p-4">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-2xl font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
