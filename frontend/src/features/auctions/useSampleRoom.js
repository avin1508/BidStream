import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { ApiError } from '../../api/client.js'
import { getSampleAuction, getSampleBids, sampleWallet } from '../../sampleData.js'
import { formatPaise } from '../../utils/money.js'
import { addToast } from '../toasts/index.js'

const REPLY_MS = 600

// UI phase only: plays the server for one auction room. Deleted when the real API calls land.
export function useSampleRoom(id) {
  const dispatch = useDispatch()
  const [auction, setAuction] = useState(() => getSampleAuction(id))
  const [bids, setBids] = useState(() => getSampleBids(id))
  const [nextResult, setNextResult] = useState('accept')

  const acceptBid = (amountPaise, isMine) => {
    const seq = auction.seq + 1
    const bidderName = isMine ? 'Ra***l' : 'Ka***r'
    const createdAt = new Date().toISOString()
    setBids([
      { id: `${id}-bid-${seq}`, seq, amountPaise, bidderName, source: 'manual', createdAt },
      ...bids,
    ])
    setAuction({
      ...auction,
      seq,
      rev: auction.rev + 1,
      bidCount: auction.bidCount + 1,
      currentPricePaise: amountPaise,
      minNextBidPaise: amountPaise + auction.minIncrementPaise,
      leaderName: bidderName,
      isLeading: isMine,
      myHoldPaise: isMine ? amountPaise : 0,
    })
  }

  const placeBid = async (amountPaise) => {
    await new Promise((resolve) => setTimeout(resolve, REPLY_MS))
    setNextResult('accept')

    if (nextResult === 'rate_limited') {
      throw new ApiError({
        status: 429,
        code: 'RATE_LIMITED',
        message: 'Too many bids. Slow down.',
        details: { retryAfterSeconds: 3 },
      })
    }
    if (nextResult === 'no_money' || amountPaise > sampleWallet.availablePaise) {
      throw new ApiError({
        status: 402,
        code: 'INSUFFICIENT_FUNDS',
        message: `You need ${formatPaise(amountPaise)} available for this bid.`,
        details: { availablePaise: sampleWallet.availablePaise, neededPaise: amountPaise },
      })
    }
    if (nextResult === 'lost_race') {
      acceptBid(amountPaise, false)
      const minNextBidPaise = amountPaise + auction.minIncrementPaise
      throw new ApiError({
        status: 409,
        code: 'BID_TOO_LOW',
        message: `Someone bid ${formatPaise(amountPaise)} first. The minimum bid is now ${formatPaise(minNextBidPaise)}.`,
        details: { currentPricePaise: amountPaise, minNextBidPaise },
      })
    }
    acceptBid(amountPaise, true)
  }

  const outbid = () => {
    const amountPaise = auction.minNextBidPaise
    acceptBid(amountPaise, false)
    if (!auction.isLeading) return
    const message = `You've been outbid: ${formatPaise(amountPaise)}`
    dispatch(addToast({ id: crypto.randomUUID(), message }))
  }

  const endAuction = () => {
    const { bidCount, currentPricePaise, leaderName, isLeading } = auction
    setAuction({
      ...auction,
      status: bidCount > 0 ? 'settled' : 'unsold',
      winnerName: leaderName,
      finalPricePaise: currentPricePaise,
      isWinner: isLeading,
      isLeading: false,
      myHoldPaise: 0,
    })
  }

  return {
    auction,
    bids,
    wallet: {
      availablePaise: sampleWallet.availablePaise - auction.myHoldPaise,
      heldPaise: sampleWallet.heldPaise + auction.myHoldPaise,
    },
    placeBid,
    toggleWatch: () => setAuction({ ...auction, isWatching: !auction.isWatching }),
    controls: { nextResult, setNextResult, outbid, endAuction },
  }
}
