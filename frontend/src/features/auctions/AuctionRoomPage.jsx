import { useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router'
import { getSampleAuction } from '../../sampleData.js'
import { WatchButton } from '../watchlist/index.js'
import { AuctionRoom } from './AuctionRoom.jsx'
import { BidPanel } from './BidPanel.jsx'
import { SampleControls } from './SampleControls.jsx'
import { useSampleRoom } from './useSampleRoom.js'

const BIDS_PAGE_SIZE = 10

// UI phase only: the API step replaces useSampleRoom with the store.
function SampleRoom({ id }) {
  const { user } = useOutletContext()
  const { auction, bids, wallet, placeBid, toggleWatch, controls } = useSampleRoom(id)
  const [visibleCount, setVisibleCount] = useState(BIDS_PAGE_SIZE)

  return (
    <>
      <AuctionRoom
        status="succeeded"
        auction={auction}
        bids={bids.slice(0, visibleCount)}
        hasMoreBids={bids.length > visibleCount}
        onLoadMoreBids={() => setVisibleCount(visibleCount + BIDS_PAGE_SIZE)}
        bidPanel={
          <BidPanel
            auction={auction}
            user={user}
            wallet={wallet}
            onPlaceBid={placeBid}
            watchButton={<WatchButton isWatching={auction.isWatching} onToggle={toggleWatch} />}
          />
        }
      />
      {auction.status === 'live' && <SampleControls {...controls} />}
    </>
  )
}

export function AuctionRoomPage() {
  const { id } = useParams()

  if (!getSampleAuction(id)) {
    return (
      <>
        <h1 className="text-2xl font-bold">Auction not found</h1>
        <Link to="/auctions" className="mt-4 inline-block text-accent underline">
          Browse auctions
        </Link>
      </>
    )
  }

  // The key starts with a fresh room when the URL moves to another auction.
  return <SampleRoom key={id} id={id} />
}
