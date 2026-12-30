import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { SellerDashboardPage } from './index.js'

function renderPage(search = '') {
  render(
    <MemoryRouter initialEntries={[`/sell${search}`]}>
      <SellerDashboardPage />
    </MemoryRouter>,
  )
}

test('only an upcoming auction can be cancelled', async () => {
  renderPage()
  expect(screen.getByRole('link', { name: 'Sitar' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Cancel/ })).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Upcoming' }))
  expect(screen.getByRole('button', { name: 'Cancel: Pashmina Shawl' })).toBeInTheDocument()
})

test('cancelling needs a reason, then moves the auction to Cancelled', async () => {
  renderPage('?status=scheduled')
  await userEvent.click(screen.getByRole('button', { name: 'Cancel: Pashmina Shawl' }))

  const dialog = within(screen.getByRole('dialog'))
  const confirm = dialog.getByRole('button', { name: 'Cancel this auction' })
  await userEvent.click(confirm)
  expect(dialog.getByText('Enter a reason')).toBeInTheDocument()

  await userEvent.type(dialog.getByLabelText('Reason'), 'Item is damaged')
  await userEvent.click(confirm)
  expect(await screen.findByText('No auctions here')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Cancelled' }))
  expect(screen.getByRole('link', { name: 'Pashmina Shawl' })).toBeInTheDocument()
})
