import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { getSampleAuction, getSampleBids } from '../../sampleData.js'
import { AuctionRoom } from './AuctionRoom.jsx'

const BIDS_PAGE_SIZE = 10

// UI phase only: the API step replaces this with GET /auctions/:id and its bids.
function SampleRoom({ auction }) {
  const [bids] = useState(() => getSampleBids(auction.id))
  const [visibleCount, setVisibleCount] = useState(BIDS_PAGE_SIZE)

  return (
    <AuctionRoom
      status="succeeded"
      auction={auction}
      bids={bids.slice(0, visibleCount)}
      hasMoreBids={bids.length > visibleCount}
      onLoadMoreBids={() => setVisibleCount(visibleCount + BIDS_PAGE_SIZE)}
    />
  )
}

export function AuctionRoomPage() {
  const { id } = useParams()
  const auction = getSampleAuction(id)

  if (!auction) {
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
  return <SampleRoom key={id} auction={auction} />
}
