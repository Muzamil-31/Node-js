import { Switch } from '@/components/ui/shadcn/switch'
import { useAuth } from '@/hooks/useAuth'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { sortFields } from '@/utils/userFilters'
import { UserAvatar } from './UserAvatar'
import { RoleBadge, StatusBadge } from './UserStatus'
import { UserActions } from './UserActions'

export function UserTable({ view, change, admin, search, onDelete, onToggle }) {
  const { user: session } = useAuth()
  return <table className="learner-table" aria-label="User directory">
    <thead><tr>{Object.entries(sortFields).map(([key, label]) => {
      const current = view.sort === key
      const Icon = !current ? ArrowUpDown : view.desc ? ArrowDown : ArrowUp
      return <th scope="col" key={key} aria-sort={current ? (view.desc ? 'descending' : 'ascending') : undefined}>
        <button onClick={() => change({ sort: key, dir: current && !view.desc ? '' : 'desc' })}>
          {label}<Icon size={14} aria-hidden="true" />
        </button>
      </th>
    })}<th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{view.rows.map(user => <tr key={user._id}>
      <th scope="row"><Link to={'/users/' + user._id + search}>
        <UserAvatar name={user.name} avatar={user.avatar} />
        <span>{user.name}</span>
      </Link></th>
      <td><span className="card-field">Email</span>{user.email}</td>
      <td><span className="card-field">Role</span><RoleBadge user={user} /></td>
      <td><span className="card-field">Status</span><span className="cluster">
        <StatusBadge user={user} />
        {admin && <Switch checked={user.isActive} disabled={session.id === user._id}
          aria-label={'Active account for ' + user.name} onCheckedChange={() => onToggle(user)} />}
      </span></td>
      <td><UserActions user={user} admin={admin} search={search} onDelete={onDelete} onToggle={onToggle} /></td>
    </tr>)}</tbody>
  </table>
}
