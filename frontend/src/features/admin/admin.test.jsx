import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { AdminAuctionsPage, AdminLayout, AdminOverviewPage, AdminUsersPage } from './index.js'

function renderAt(path, user = { id: 'u1', role: 'admin' }) {
  const router = createMemoryRouter(
    [
      {
        element: <Outlet context={{ user }} />,
        children: [
          {
            path: '/admin',
            element: <AdminLayout />,
            children: [
              { index: true, element: <AdminOverviewPage /> },
              { path: 'auctions', element: <AdminAuctionsPage /> },
              { path: 'users', element: <AdminUsersPage /> },
            ],
          },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(<RouterProvider router={router} />)
}

const rowOf = (name) => within(screen.getByRole('rowheader', { name }).closest('tr'))

test.each([
  ['a guest', null],
  ['a normal user', { id: 'u1', role: 'user' }],
])('%s does not see the admin pages', (_, user) => {
  renderAt('/admin', user)
  expect(screen.getByText('This page is only for admins')).toBeInTheDocument()
  expect(screen.queryByText('Queues')).not.toBeInTheDocument()
})

test('the overview points out a queue with failed jobs', () => {
  renderAt('/admin')
  expect(rowOf('email').getByText('Needs attention')).toBeInTheDocument()
  expect(rowOf('settlement').getByText('OK')).toBeInTheDocument()
})

test('an admin can cancel a live auction, but not a settled one', async () => {
  renderAt('/admin/auctions')
  expect(rowOf('Antique Wall Clock').queryByRole('button')).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Cancel: Road Bicycle' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Cancel Road Bicycle?' }))
  await userEvent.type(dialog.getByLabelText('Reason'), 'Fake item')
  await userEvent.click(dialog.getByRole('button', { name: 'Cancel this auction' }))

  expect(await rowOf('Road Bicycle').findByText('Cancelled')).toBeInTheDocument()
})

test('search and status narrow the auctions together', async () => {
  renderAt('/admin/auctions')
  await userEvent.type(screen.getByRole('searchbox'), 'clock{Enter}')
  expect(screen.getAllByRole('rowheader')).toHaveLength(1)

  await userEvent.selectOptions(screen.getByLabelText('Status'), 'live')
  expect(screen.getByText('No auctions found')).toBeInTheDocument()
})

test('bans a user after a confirmation, and never offers it for yourself', async () => {
  renderAt('/admin/users')
  expect(rowOf('Rahul Verma').queryByRole('button')).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Ban: Meera Shah' }))
  await userEvent.click(screen.getByRole('button', { name: 'Ban user' }))

  expect(await screen.findByRole('button', { name: 'Unban: Meera Shah' })).toBeInTheDocument()
  expect(rowOf('Meera Shah').getByText('Banned')).toBeInTheDocument()
})
