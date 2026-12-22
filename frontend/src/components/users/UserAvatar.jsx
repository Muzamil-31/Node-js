import '@/components/students/students.css'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ErrorState, Skeleton } from '@/components/common/Feedback'
import { Button } from '@/components/ui/shadcn/button'
import { errorMessage } from '@/services/api'

export function UserAvatar({ name, avatar, size = 'md' }) {
  const [failed, setFailed] = useState(null)
  const classes = { md: 'user-avatar', lg: 'user-avatar-lg', xl: 'user-avatar-xl' }
  if (avatar && failed !== avatar) {
    return <img src={avatar} alt="" className={classes[size] || classes.md} onError={() => setFailed(avatar)} />
  }
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase()
  return <span className={classes[size] + ' user-avatar-fallback'} aria-hidden="true">{initials}</span>
}

export function Back({ search }) {
  return <Link className="learner-back" to={'/users' + search}><ArrowLeft size={16} />User directory</Link>
}

export function UserState({ query, children }) {
  if (query.isPending) return <div role="status" className="space-y-4">
    <span className="sr-only">Loading user records</span>
    <Skeleton className="h-16" /><Skeleton className="h-72" />
  </div>
  if (query.isError) {
    const status = query.error.response?.status
    if (status === 403) return <Navigate replace to="/403" />
    if (status === 404 || status === 400 || query.error.message === 'Invalid user ID') return <ErrorState title="User unavailable"
      description="Check the user ID or return to the directory." action={<Back search="" />} />
    return <ErrorState title="Could not load user records" description={errorMessage(query.error)}
      action={<Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}>Retry</Button>} />
  }
  return children
}
