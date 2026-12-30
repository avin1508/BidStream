import { Outlet, useLocation, useOutletContext } from 'react-router'
import { TabLinks } from '../../components/ui/TabLinks.jsx'

const TABS = [
  { value: '/admin', label: 'Overview', to: '/admin' },
  { value: '/admin/auctions', label: 'Auctions', to: '/admin/auctions' },
  { value: '/admin/users', label: 'Users', to: '/admin/users' },
]

export function AdminLayout() {
  const { user } = useOutletContext()
  const { pathname } = useLocation()

  // Only for a clear message. The server checks the role on every admin request.
  if (user?.role !== 'admin') {
    return <h1 className="text-2xl font-bold">This page is only for admins</h1>
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Admin</h1>
      <div className="mt-6">
        <TabLinks label="Admin pages" tabs={TABS} value={pathname} />
      </div>
      <div className="mt-6">
        <Outlet context={{ user }} />
      </div>
    </>
  )
}
