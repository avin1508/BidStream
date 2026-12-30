import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { CancelAuctionDialog } from '../../components/auction/CancelAuctionDialog.jsx'
import { Select } from '../../components/ui/Select.jsx'
import { sampleAuctions } from '../../sampleData.js'
import { AdminAuctionList } from './AdminAuctionList.jsx'
import { AdminSearch } from './AdminSearch.jsx'

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'scheduled', label: 'Upcoming' },
  { value: 'live', label: 'Live' },
  { value: 'ended', label: 'Ended' },
  { value: 'settled', label: 'Sold' },
  { value: 'unsold', label: 'Unsold' },
  { value: 'cancelled', label: 'Cancelled' },
]

export function AdminAuctionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const status = searchParams.get('status') ?? ''

  // UI phase only: the API step replaces this with GET /admin/auctions and POST cancel.
  const [auctions, setAuctions] = useState(sampleAuctions)
  const [auctionToCancel, setAuctionToCancel] = useState(null)
  const visible = auctions.filter(
    (auction) =>
      auction.title.toLowerCase().includes(q.toLowerCase()) &&
      (!status || auction.status === status),
  )

  const cancelAuction = async (cancelReason) => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    setAuctions(
      auctions.map((auction) =>
        auction.id === auctionToCancel.id
          ? { ...auction, status: 'cancelled', cancelReason }
          : auction,
      ),
    )
    setAuctionToCancel(null)
  }

  const setFilter = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next)
  }

  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Auctions</h2>
      <div className="mb-4 flex flex-wrap items-end gap-4">
        <AdminSearch label="Search by title" value={q} onSearch={(text) => setFilter('q', text)} />
        <Select
          label="Status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(event) => setFilter('status', event.target.value)}
        />
      </div>
      <AdminAuctionList status="succeeded" auctions={visible} onCancel={setAuctionToCancel} />
      <CancelAuctionDialog
        auction={auctionToCancel}
        onClose={() => setAuctionToCancel(null)}
        onConfirm={cancelAuction}
      />
    </>
  )
}
