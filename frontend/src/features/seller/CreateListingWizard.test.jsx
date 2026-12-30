import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CreateListingWizard } from './CreateListingWizard.jsx'
import { toLocalInput } from './listingSchema.js'

const image = { publicId: 'p1', url: 'blob:photo', width: 400, height: 300 }
const photo = new File(['x'], 'watch.png', { type: 'image/png' })

const next = () => userEvent.click(screen.getByRole('button', { name: 'Next' }))
const heading = (name) => screen.findByRole('heading', { name })

function renderWizard(props) {
  const onPublish = vi.fn().mockResolvedValue()
  render(<CreateListingWizard onPublish={onPublish} onUpload={async () => image} {...props} />)
  return onPublish
}

async function goToPhotos() {
  await userEvent.type(screen.getByLabelText('Title'), 'HMT Watch')
  await userEvent.type(screen.getByLabelText('Description'), 'Works well')
  await userEvent.selectOptions(screen.getByLabelText('Category'), 'collectibles')
  await userEvent.selectOptions(screen.getByLabelText('Condition'), 'good')
  await next()
  await heading('Photos')
}

async function goToReview() {
  await goToPhotos()
  await userEvent.upload(screen.getByLabelText('Add photos'), photo)
  await screen.findByAltText('Photo 1')
  await next()
  await heading('Auction settings')
  await userEvent.type(screen.getByLabelText('Starting price (₹)'), '1500')
  await next()
  await heading('Review')
}

test('a step with errors does not let the seller continue', async () => {
  renderWizard()
  await next()

  expect(await screen.findByText('Use at least 3 characters')).toBeInTheDocument()
  expect(screen.getByText('Choose a category')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Details' })).toBeInTheDocument()
})

test('Back keeps what was typed', async () => {
  renderWizard()
  await goToPhotos()
  await userEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByLabelText('Title')).toHaveValue('HMT Watch')
})

test('needs a photo, and says so when an upload fails', async () => {
  renderWizard({ onUpload: async () => Promise.reject(new Error('offline')) })
  await goToPhotos()
  await next()
  expect(await screen.findByText('Add at least 1 photo')).toBeInTheDocument()

  await userEvent.upload(screen.getByLabelText('Add photos'), photo)
  expect(await screen.findByText('1 photo(s) did not upload. Try again.')).toBeInTheDocument()
})

test('publishes paise and UTC times', async () => {
  const onPublish = renderWizard()
  await goToReview()
  expect(screen.getByText('₹1,500')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Publish auction' }))

  const { listing, auction } = onPublish.mock.calls[0][0]
  expect(listing).toEqual({
    title: 'HMT Watch',
    description: 'Works well',
    category: 'collectibles',
    condition: 'good',
    images: [image],
  })
  expect(auction).toMatchObject({ startingPricePaise: 150000, minIncrementPaise: 5000 })
  expect(new Date(auction.endsAt) - new Date(auction.startsAt)).toBe(24 * 60 * 60 * 1000)
})

test('refuses a start time in the past', async () => {
  renderWizard()
  await goToPhotos()
  await userEvent.upload(screen.getByLabelText('Add photos'), photo)
  await screen.findByAltText('Photo 1')
  await next()
  await heading('Auction settings')

  const yesterday = toLocalInput(new Date(Date.now() - 24 * 60 * 60 * 1000))
  fireEvent.change(screen.getByLabelText('Starts at'), { target: { value: yesterday } })
  await next()
  expect(await screen.findByText('Choose a time in the future')).toBeInTheDocument()
})

test('a failed publish shows the reason and keeps the review open', async () => {
  renderWizard({ onPublish: vi.fn().mockRejectedValue(new Error('Server is down')) })
  await goToReview()
  await userEvent.click(screen.getByRole('button', { name: 'Publish auction' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Server is down')
  expect(screen.getByRole('heading', { name: 'Review' })).toBeInTheDocument()
})
