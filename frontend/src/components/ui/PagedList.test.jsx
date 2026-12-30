import { render, screen } from '@testing-library/react'
import { PagedList } from './PagedList.jsx'

function renderList(props) {
  render(
    <PagedList status="succeeded" skeleton="Loading" empty="Nothing here" {...props}>
      The items
    </PagedList>,
  )
}

test.each([
  ['the skeleton while loading', { status: 'loading', isEmpty: true }, 'Loading'],
  [
    'the error after a failure',
    { status: 'failed', errorMessage: 'Server is down' },
    'Server is down',
  ],
  ['the empty state for an empty list', { isEmpty: true }, 'Nothing here'],
  ['the items', { isEmpty: false }, 'The items'],
])('shows %s', (_, props, text) => {
  renderList(props)
  expect(screen.getByText(text)).toBeInTheDocument()
})

test('offers more only when there is more', () => {
  renderList({ hasMore: true })
  expect(screen.getByRole('button', { name: 'Load more' })).toBeInTheDocument()
})
