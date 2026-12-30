import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { ErrorState } from '../../components/ui/ErrorState.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { StoreAuctionCard } from './StoreAuctionCard.jsx'
import { AUCTION_GRID_CLASSES } from '../../components/auction/auctionGrid.js'
import { fetchHome, selectHome } from './auctionsSlice.js'

const SECTIONS = [
  { key: 'live', title: 'Live now' },
  { key: 'endingSoon', title: 'Ending soon' },
  { key: 'hot', title: 'Hot' },
]

const GRID_CLASSES = `mt-3 ${AUCTION_GRID_CLASSES}`

export function HomePage() {
  const dispatch = useDispatch()
  const home = useSelector(selectHome)

  useEffect(() => {
    dispatch(fetchHome())
  }, [dispatch])

  // After the first load, keep showing the lists while they refresh.
  const hasAuctions = SECTIONS.some(({ key }) => home[key].length > 0)
  const isFirstLoad = !hasAuctions && (home.status === 'idle' || home.status === 'loading')

  return (
    <>
      <h1 className="text-2xl font-bold">Home</h1>

      {home.status === 'failed' && (
        <div className="mt-6">
          <ErrorState message={home.error.message} onRetry={() => dispatch(fetchHome())} />
        </div>
      )}

      {isFirstLoad && (
        <div className={GRID_CLASSES}>
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-60" />
          ))}
        </div>
      )}

      {(hasAuctions || home.status === 'succeeded') &&
        SECTIONS.map(({ key, title }) => (
          <section key={key} className="mt-8">
            <h2 className="text-lg font-semibold">{title}</h2>
            {home[key].length === 0 ? (
              <p className="mt-3 text-muted">No auctions here right now.</p>
            ) : (
              <div className={GRID_CLASSES}>
                {home[key].map((id) => (
                  <StoreAuctionCard key={id} id={id} />
                ))}
              </div>
            )}
          </section>
        ))}
    </>
  )
}
