import { useSelector } from 'react-redux'
import { AuctionCard } from '../../components/auction/AuctionCard.jsx'
import { selectAuctionById } from './auctionsSlice.js'

// Reads one auction from the store, so only this card re-renders when that auction changes.
export function StoreAuctionCard({ id }) {
  const auction = useSelector((state) => selectAuctionById(state, id))
  return <AuctionCard auction={auction} />
}
