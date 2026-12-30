import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { filterAuctions } from '../../api/mocks/filterAuctions.js'
import { sampleAuctions } from '../../sampleData.js'
import { BrowseFilters } from './BrowseFilters.jsx'
import { readFilters } from './browseQuery.js'
import { BrowseResults } from './BrowseResults.jsx'

const PAGE_SIZE = 8

// UI phase only: the API step replaces this with a request to GET /auctions.
function SampleResults({ filters, onClearFilters }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const matches = filterAuctions(sampleAuctions, filters)

  return (
    <BrowseResults
      status="succeeded"
      auctions={matches.slice(0, visibleCount)}
      hasMore={matches.length > visibleCount}
      onLoadMore={() => setVisibleCount(visibleCount + PAGE_SIZE)}
      onClearFilters={onClearFilters}
    />
  )
}

export function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = readFilters(searchParams)

  const handleChange = (changes) => {
    const next = new URLSearchParams(searchParams)
    for (const [name, value] of Object.entries(changes)) {
      if (value === '' || value === null) next.delete(name)
      else next.set(name, value)
    }
    setSearchParams(next)
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Browse</h1>
      {filters.q && <p className="mt-1 text-muted">Results for “{filters.q}”</p>}

      <div className="mt-6">
        <BrowseFilters filters={filters} onChange={handleChange} />
      </div>

      <section aria-label="Auctions" className="mt-8">
        {/* The key starts again from the first page when any filter changes. */}
        <SampleResults
          key={searchParams.toString()}
          filters={filters}
          onClearFilters={() => setSearchParams({})}
        />
      </section>
    </>
  )
}
