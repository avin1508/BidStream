const STATUSES = {
  scheduled: { label: 'Upcoming', className: 'border-border text-text' },
  live: { label: 'Live', className: 'border-accent text-accent' },
  ended: { label: 'Ended', className: 'border-border text-muted' },
  settled: { label: 'Sold', className: 'border-border text-muted' },
  unsold: { label: 'Unsold', className: 'border-border text-muted' },
  cancelled: { label: 'Cancelled', className: 'border-danger text-danger' },
}

export function AuctionStatusBadge({ status, className = '' }) {
  const { label, className: colours } = STATUSES[status]
  return (
    <span
      className={`rounded-full border bg-bg px-2 py-0.5 text-xs font-semibold ${colours} ${className}`}
    >
      {label}
    </span>
  )
}
