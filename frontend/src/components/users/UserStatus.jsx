import { Badge } from '@/components/common/Feedback'

export function RoleBadge({ user }) {
  return <Badge tone={user.role === 'admin' ? 'info' : 'neutral'}>
    {user.role === 'admin' ? 'Administrator' : 'Regular user'}
  </Badge>
}

export function StatusBadge({ user }) {
  return <Badge tone={user.isActive ? 'success' : 'warning'}>
    {user.isActive ? 'Active' : 'Inactive'}
  </Badge>
}
