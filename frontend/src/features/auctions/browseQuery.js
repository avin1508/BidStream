import { CATEGORY_OPTIONS } from '../../components/auction/listingOptions.js'

export const STATUS_OPTIONS = [
  { value: 'live', label: 'Live' },
  { value: 'scheduled', label: 'Upcoming' },
  { value: 'ended', label: 'Ended' },
]

export const CATEGORY_FILTER_OPTIONS = [{ value: '', label: 'All categories' }, ...CATEGORY_OPTIONS]

export const SORT_OPTIONS = [
  { value: 'ending_soon', label: 'Ending soon' },
  { value: 'newest', label: 'Newest' },
  { value: 'most_bids', label: 'Most bids' },
]

// Anyone can edit the URL, so an unknown value falls back to the first option.
function readOption(searchParams, name, options) {
  const value = searchParams.get(name)
  return options.some((option) => option.value === value) ? value : options[0].value
}

function readPaise(searchParams, name) {
  const text = searchParams.get(name) ?? ''
  return /^\d+$/.test(text) ? Number(text) : null
}

// The names match the query of GET /auctions in docs/API.md.
export function readFilters(searchParams) {
  return {
    status: readOption(searchParams, 'status', STATUS_OPTIONS),
    category: readOption(searchParams, 'category', CATEGORY_FILTER_OPTIONS),
    sort: readOption(searchParams, 'sort', SORT_OPTIONS),
    q: searchParams.get('q') ?? '',
    minPricePaise: readPaise(searchParams, 'minPricePaise'),
    maxPricePaise: readPaise(searchParams, 'maxPricePaise'),
  }
}
