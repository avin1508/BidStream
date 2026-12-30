import { useState } from 'react'
import { Outlet } from 'react-router'
import { ToastList } from '../features/toasts/index.js'
import { sampleUnreadCount, sampleUser, sampleWallet } from '../sampleData.js'
import { Header } from './Header.jsx'

export function AppLayout() {
  // UI phase only: the auth slice replaces this. Reload the page to be logged in again.
  const [user, setUser] = useState(sampleUser)

  return (
    <>
      <Header
        user={user}
        availablePaise={sampleWallet.availablePaise}
        unreadCount={sampleUnreadCount}
        onLogout={() => setUser(null)}
      />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet context={{ user }} />
      </main>
      <ToastList />
    </>
  )
}
