import { useParams } from 'react-router'

export function AuctionRoomPage() {
  const { id } = useParams()

  return (
    <>
      <h1 className="text-2xl font-bold">Auction Room</h1>
      <p className="mt-2 text-muted">Auction id: {id}</p>
    </>
  )
}
