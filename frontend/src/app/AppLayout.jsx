import { Outlet } from 'react-router'
import { ToastList } from '../features/toasts/index.js'
import { Header } from './Header.jsx'

export function AppLayout() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <ToastList />
    </>
  )
}
