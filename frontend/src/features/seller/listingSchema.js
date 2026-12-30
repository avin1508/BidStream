import { z } from 'zod'
import { CATEGORY_OPTIONS, CONDITION_OPTIONS } from '../../components/auction/listingOptions.js'
import { rupeesToPaise } from '../../utils/money.js'

const MINUTE_MS = 60 * 1000
const DAY_MINUTES = 24 * 60

export const MAX_PHOTOS = 6

// 5 minutes to 7 days (F5 in docs/REQUIREMENTS.md).
export const DURATION_OPTIONS = [
  { value: '5', label: '5 minutes' },
  { value: '60', label: '1 hour' },
  { value: String(DAY_MINUTES), label: '1 day' },
  { value: String(3 * DAY_MINUTES), label: '3 days' },
  { value: String(7 * DAY_MINUTES), label: '7 days' },
]

const oneOf = (options, message) =>
  z.enum(
    options.map(({ value }) => value),
    message,
  )
const rupees = z.string().refine((text) => rupeesToPaise(text) > 0, 'Enter an amount like 1500')

// The values are what the inputs hold (text). toRequests turns them into API bodies.
export const listingSchema = z.object({
  title: z.string().trim().min(3, 'Use at least 3 characters').max(100, 'Use 100 or fewer'),
  description: z.string().trim().min(1, 'Describe the item').max(5000, 'Use 5,000 or fewer'),
  category: oneOf(CATEGORY_OPTIONS, 'Choose a category'),
  condition: oneOf(CONDITION_OPTIONS, 'Choose a condition'),
  images: z.array(z.any()).min(1, 'Add at least 1 photo').max(MAX_PHOTOS),
  startingPrice: rupees,
  minIncrement: rupees,
  startsAt: z
    .string()
    .refine((text) => new Date(text).getTime() > Date.now(), 'Choose a time in the future'),
  durationMinutes: oneOf(DURATION_OPTIONS, 'Choose a duration'),
})

// The text a datetime-local input needs, in the seller's own time zone.
export function toLocalInput(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * MINUTE_MS)
  return local.toISOString().slice(0, 16)
}

export function getDefaultValues() {
  return {
    title: '',
    description: '',
    category: '',
    condition: '',
    images: [],
    startingPrice: '',
    minIncrement: '50',
    startsAt: toLocalInput(new Date(Date.now() + 15 * MINUTE_MS)),
    durationMinutes: String(DAY_MINUTES),
  }
}

export function getEndsAt({ startsAt, durationMinutes }) {
  return new Date(new Date(startsAt).getTime() + Number(durationMinutes) * MINUTE_MS)
}

// The bodies of POST /listings and POST /auctions. The auction also needs the new listing's id.
export function toRequests(values) {
  const { title, description, category, condition, images } = values
  return {
    listing: { title, description, category, condition, images },
    auction: {
      startingPricePaise: rupeesToPaise(values.startingPrice),
      minIncrementPaise: rupeesToPaise(values.minIncrement),
      startsAt: new Date(values.startsAt).toISOString(),
      endsAt: getEndsAt(values).toISOString(),
    },
  }
}
