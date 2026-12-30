import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { BrowseResults } from './BrowseResults.jsx'
import { BrowsePage } from './index.js'

function CurrentUrl() {
  return <output>{useLocation().search}</output>
}

function renderBrowse(search = '') {
  render(
    <MemoryRouter initialEntries={[`/auctions${search}`]}>
      <BrowsePage />
      <CurrentUrl />
    </MemoryRouter>,
  )
}

const cardTitles = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

test('changing a filter updates the URL and the list', async () => {
  renderBrowse('?q=bo')
  await userEvent.selectOptions(screen.getByLabelText('Category'), 'sports')

  expect(screen.getByRole('status')).toHaveTextContent('?q=bo&category=sports')
  expect(cardTitles()).toEqual(['Carrom Board'])
})

test('reads the filters from the URL, and ignores a value it does not know', () => {
  renderBrowse('?status=ended&sort=nonsense')

  expect(screen.getByLabelText('Status')).toHaveValue('ended')
  expect(screen.getByLabelText('Sort by')).toHaveValue('ending_soon')
  expect(cardTitles()).toEqual([
    'Study Lamp',
    'Tennis Racket',
    'Antique Wall Clock',
    'Ceramic Vase',
  ])
})

test('the price filter takes rupees and puts paise in the URL', async () => {
  renderBrowse()
  await userEvent.type(screen.getByLabelText('Min price (₹)'), '18000')
  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))

  expect(screen.getByRole('status')).toHaveTextContent('?minPricePaise=1800000')
  expect(cardTitles()).toEqual(['Signed Cricket Bat', 'Road Bicycle'])
})

test('refuses a min price above the max price', async () => {
  renderBrowse()
  await userEvent.type(screen.getByLabelText('Min price (₹)'), '500')
  await userEvent.type(screen.getByLabelText('Max price (₹)'), '100')
  await userEvent.click(screen.getByRole('button', { name: 'Apply' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Min price is more than max price')
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

test('shows an empty state, and Clear filters brings the list back', async () => {
  renderBrowse('?q=spaceship')
  expect(screen.getByText('No auctions found')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(cardTitles()).toHaveLength(8)
})

test('Load more shows the next auctions', async () => {
  renderBrowse()
  await userEvent.click(screen.getByRole('button', { name: 'Load more' }))

  expect(cardTitles()).toHaveLength(11)
  expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument()
})

test('a failed load shows the message and a retry button', async () => {
  const onRetry = vi.fn()
  render(<BrowseResults status="failed" errorMessage="Server is down" onRetry={onRetry} />)

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(screen.getByText('Server is down')).toBeInTheDocument()
  expect(onRetry).toHaveBeenCalledTimes(1)
})
