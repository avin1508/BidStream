import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  getLabel,
} from '../../components/auction/listingOptions.js'
import { formatPaise, rupeesToPaise } from '../../utils/money.js'
import { formatDateTime } from '../../utils/time.js'
import { getEndsAt } from './listingSchema.js'

export function ListingReview({ values }) {
  const rows = [
    ['Title', values.title],
    ['Description', values.description],
    ['Category', getLabel(CATEGORY_OPTIONS, values.category)],
    ['Condition', getLabel(CONDITION_OPTIONS, values.condition)],
    ['Photos', values.images.length],
    ['Starting price', formatPaise(rupeesToPaise(values.startingPrice))],
    ['Minimum increment', formatPaise(rupeesToPaise(values.minIncrement))],
    ['Starts', formatDateTime(values.startsAt)],
    ['Ends', formatDateTime(getEndsAt(values))],
  ]

  return (
    <>
      <img
        src={values.images[0].url}
        alt="Cover"
        className="aspect-4/3 w-48 rounded-lg border border-border object-cover"
      />
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0 break-words whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
