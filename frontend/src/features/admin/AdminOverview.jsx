import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { AdminTable } from './AdminTable.jsx'

// `overview` is the response of GET /admin/overview.
export function AdminOverview({ status, errorMessage, onRetry, overview }) {
  if (status === 'loading') return <Skeleton className="h-64" />
  if (status === 'failed') return <ErrorState message={errorMessage} onRetry={onRetry} />

  const numbers = [
    ['Live auctions', overview.liveAuctions],
    ['Bids per minute', overview.bidsPerMinute],
    ['Connected sockets', overview.sockets],
  ]

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-3">
        {numbers.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-border bg-surface p-4">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums">{value.toLocaleString('en-IN')}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-8 mb-3 text-lg font-semibold">Queues</h3>
      <AdminTable label="Queues" columns={['Queue', 'Waiting', 'Active', 'Failed', 'Health']}>
        {overview.queues.map(({ name, waiting, active, failed }) => (
          <tr key={name} className="tabular-nums">
            <th scope="row" className="font-normal">
              {name}
            </th>
            <td>{waiting}</td>
            <td>{active}</td>
            <td>{failed}</td>
            <td className={failed > 0 ? 'text-danger' : 'text-accent'}>
              {failed > 0 ? 'Needs attention' : 'OK'}
            </td>
          </tr>
        ))}
      </AdminTable>
    </>
  )
}
