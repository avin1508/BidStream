import { useState } from 'react'
import { Outlet } from 'react-router'
import { ToastList } from '../features/toasts/index.js'
import { sampleNotifications, sampleUser, sampleWallet } from '../sampleData.js'
import { Header } from './Header.jsx'

export function AppLayout() {
  // UI phase only: the auth slice replaces this. Reload the page to be logged in again.
  const [user, setUser] = useState(sampleUser)
  const [notifications, setNotifications] = useState(sampleNotifications)

  return (
    <>
      <Header
        user={user}
        availablePaise={sampleWallet.availablePaise}
        unreadCount={notifications.filter(({ readAt }) => readAt === null).length}
        onLogout={() => setUser(null)}
      />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet context={{ user, notifications, setNotifications }} />
      </main>
      <ToastList />
    </>
  )
}
