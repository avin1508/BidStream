import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { formatPaise } from '../../utils/money.js'
import { formatDateTime } from '../../utils/time.js'

const TYPE_LABELS = {
  topup: 'Money added',
  hold: 'Held for a bid',
  release: 'Hold released',
  capture: 'Auction payment',
  refund: 'Refund',
}

function formatSigned(paise) {
  return `${paise < 0 ? '−' : '+'}${formatPaise(Math.abs(paise))}`
}

// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function TransactionList({ transactions = [], ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={transactions.length === 0}
      skeleton={<Skeleton className="h-48" />}
      empty={
        <EmptyState title="No transactions yet">
          <p>Add money to start bidding.</p>
        </EmptyState>
      }
    >
      <ul className="divide-y divide-border">
        {transactions.map(({ id, type, title, amountPaise, balanceAfterPaise, createdAt }) => (
          <li key={id} className="flex justify-between gap-4 py-3">
            <div>
              <p>{title ? `${TYPE_LABELS[type]}: ${title}` : TYPE_LABELS[type]}</p>
              <p className="text-sm text-muted">{formatDateTime(createdAt)}</p>
            </div>
            <div className="text-right tabular-nums">
              <p className={`font-semibold ${amountPaise > 0 ? 'text-accent' : ''}`}>
                {formatSigned(amountPaise)}
              </p>
              <p className="text-sm text-muted">Available {formatPaise(balanceAfterPaise)}</p>
            </div>
          </li>
        ))}
      </ul>
    </PagedList>
  )
}
