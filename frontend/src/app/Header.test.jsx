import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { Header } from './Header.jsx'

const user = { id: 'u1', name: 'Rahul', email: 'rahul@example.com', role: 'user', avatarUrl: null }

function CurrentUrl() {
  const { pathname, search } = useLocation()
  return <output>{pathname + search}</output>
}

function renderHeader(props) {
  render(
    <MemoryRouter>
      <Header user={user} availablePaise={1200000} unreadCount={3} onLogout={() => {}} {...props} />
      <CurrentUrl />
    </MemoryRouter>,
  )
}

const openMenu = () => userEvent.click(screen.getByRole('button', { name: 'Account menu' }))

test('a guest sees Log in and Sign up, and nothing personal', () => {
  renderHeader({ user: null })

  expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Sign up' })).toBeInTheDocument()
  expect(screen.queryByText('₹12,000')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Account menu' })).not.toBeInTheDocument()
})

test('a user sees the balance and the unread count', () => {
  renderHeader()

  expect(screen.getByText('₹12,000')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Notifications, 3 unread' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
})

test('only an admin sees the Admin link', async () => {
  renderHeader()
  await openMenu()
  expect(screen.getByRole('link', { name: 'My bids' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
})

test('an admin sees the Admin link', async () => {
  renderHeader({ user: { ...user, role: 'admin' } })
  await openMenu()
  expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument()
})

test('the menu closes on Escape and on a click outside', async () => {
  renderHeader()

  await openMenu()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByRole('link', { name: 'My bids' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Account menu' })).toHaveFocus()

  await openMenu()
  await userEvent.click(document.body)
  expect(screen.queryByRole('link', { name: 'My bids' })).not.toBeInTheDocument()
})

test('Log out calls onLogout', async () => {
  const onLogout = vi.fn()
  renderHeader({ onLogout })
  await openMenu()
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
  expect(onLogout).toHaveBeenCalledTimes(1)
})

test('search opens Browse with the text in the URL', async () => {
  renderHeader()
  await userEvent.type(screen.getByRole('searchbox'), 'hmt & co{Enter}')

  expect(screen.getByRole('status')).toHaveTextContent('/auctions?q=hmt+%26+co')
  expect(screen.getByRole('searchbox')).toHaveValue('hmt & co')
})
