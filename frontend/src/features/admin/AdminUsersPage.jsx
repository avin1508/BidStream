import { useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router'
import { sampleAdminUsers } from '../../sampleData.js'
import { AdminSearch } from './AdminSearch.jsx'
import { AdminUserList } from './AdminUserList.jsx'
import { UserStatusDialog } from './UserStatusDialog.jsx'

export function AdminUsersPage() {
  const { user: currentUser } = useOutletContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''

  // UI phase only: the API step replaces this with GET and PATCH /admin/users.
  const [users, setUsers] = useState(sampleAdminUsers)
  const [selectedUser, setSelectedUser] = useState(null)
  const visible = users.filter(({ name, email }) =>
    `${name} ${email}`.toLowerCase().includes(q.toLowerCase()),
  )

  const changeStatus = async () => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const status = selectedUser.status === 'banned' ? 'active' : 'banned'
    setUsers(users.map((user) => (user.id === selectedUser.id ? { ...user, status } : user)))
    setSelectedUser(null)
  }

  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Users</h2>
      <div className="mb-4">
        <AdminSearch
          label="Search by name or email"
          value={q}
          onSearch={(text) => setSearchParams(text ? { q: text } : {})}
        />
      </div>
      <AdminUserList
        status="succeeded"
        users={visible}
        currentUserId={currentUser.id}
        onChangeStatus={setSelectedUser}
      />
      <UserStatusDialog
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onConfirm={changeStatus}
      />
    </>
  )
}
