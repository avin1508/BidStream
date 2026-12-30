import { useState } from 'react'
import { sampleWatchlist } from '../../sampleData.js'
import { Watchlist } from './Watchlist.jsx'

export function WatchlistPage() {
  // UI phase only: the API step replaces this with GET /me/watchlist and PUT or DELETE watch.
  const [unwatchedIds, setUnwatchedIds] = useState([])

  const toggleWatch = (id) => {
    setUnwatchedIds(
      unwatchedIds.includes(id)
        ? unwatchedIds.filter((unwatchedId) => unwatchedId !== id)
        : [...unwatchedIds, id],
    )
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Watchlist</h1>
      <div className="mt-6">
        <Watchlist
          status="succeeded"
          auctions={sampleWatchlist}
          unwatchedIds={unwatchedIds}
          onToggleWatch={toggleWatch}
        />
      </div>
    </>
  )
}
