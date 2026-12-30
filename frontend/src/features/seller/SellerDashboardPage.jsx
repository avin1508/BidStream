import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { CancelAuctionDialog } from '../../components/auction/CancelAuctionDialog.jsx'
import { ButtonLink } from '../../components/ui/ButtonLink.jsx'
import { TabLinks } from '../../components/ui/TabLinks.jsx'
import { sampleSellerAuctions, sampleSellerSummary } from '../../sampleData.js'
import { SellerAuctionList } from './SellerAuctionList.jsx'
import { SellerSummary } from './SellerSummary.jsx'

const TABS = [
  { value: 'live', label: 'Live' },
  { value: 'scheduled', label: 'Upcoming' },
  { value: 'ended', label: 'Ended' },
  { value: 'settled', label: 'Sold' },
  { value: 'unsold', label: 'Unsold' },
  { value: 'cancelled', label: 'Cancelled' },
].map((tab) => ({ ...tab, to: `/sell?status=${tab.value}` }))

export function SellerDashboardPage() {
  const [searchParams] = useSearchParams()
  const tab = TABS.find(({ value }) => value === searchParams.get('status')) ?? TABS[0]

  // UI phase only: the API step replaces the sample with /seller/summary and /seller/auctions.
  const [auctions, setAuctions] = useState(sampleSellerAuctions)
  const [auctionToCancel, setAuctionToCancel] = useState(null)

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

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">My auctions</h1>
        <ButtonLink to="/sell/new">Sell an item</ButtonLink>
      </div>
      <div className="mt-6">
        <SellerSummary status="succeeded" summary={sampleSellerSummary} />
      </div>
      <div className="mt-8">
        <TabLinks label="Auction status" tabs={TABS} value={tab.value} />
      </div>
      <div className="mt-6">
        <SellerAuctionList
          status="succeeded"
          auctions={auctions.filter((auction) => auction.status === tab.value)}
          onCancel={setAuctionToCancel}
        />
      </div>
      <CancelAuctionDialog
        auction={auctionToCancel}
        onClose={() => setAuctionToCancel(null)}
        onConfirm={cancelAuction}
      />
    </>
  )
}
