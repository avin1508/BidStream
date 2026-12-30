import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { PagedList } from '../../components/ui/PagedList.jsx'
import { Skeleton } from '../../components/ui/Skeleton.jsx'
import { AdminTable } from './AdminTable.jsx'

// The other props go to PagedList: status, errorMessage, onRetry, hasMore, onLoadMore.
export function AdminUserList({ users = [], currentUserId, onChangeStatus, ...listProps }) {
  return (
    <PagedList
      {...listProps}
      isEmpty={users.length === 0}
      skeleton={<Skeleton className="h-64" />}
      empty={<EmptyState title="No users found" />}
    >
      <AdminTable label="Users" columns={['Name', 'Email', 'Role', 'Status', 'Action']}>
        {users.map((user) => {
          const isBanned = user.status === 'banned'
          return (
            <tr key={user.id}>
              <th scope="row" className="font-normal">
                {user.name}
              </th>
              <td>{user.email}</td>
              <td>{user.role === 'admin' ? 'Admin' : 'User'}</td>
              <td className={isBanned ? 'text-danger' : ''}>{isBanned ? 'Banned' : 'Active'}</td>
              <td>
                {/* An admin who bans themselves could not come back in to undo it. */}
                {user.id !== currentUserId && (
                  <Button variant="secondary" onClick={() => onChangeStatus(user)}>
                    {isBanned ? 'Unban' : 'Ban'}
                    <span className="sr-only">: {user.name}</span>
                  </Button>
                )}
              </td>
            </tr>
          )
        })}
      </AdminTable>
    </PagedList>
  )
}
