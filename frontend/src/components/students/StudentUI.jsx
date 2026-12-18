import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { ErrorState, Skeleton } from '@/components/common/Feedback'
import { Button } from '@/components/ui/shadcn/button'
import { errorMessage } from '@/services/api'
import { validGPA } from '@/utils/dashboardMetrics'
import './students.css'

export function StudentAvatar({ name }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join('').toUpperCase()
  return <span className="learner-avatar" aria-hidden="true">{initials}</span>
}

export function Grade({ value }) {
  return validGPA(value) ? <span className="learner-grade">{value.toFixed(2)}</span> :
    <span className="text-muted-foreground">Not recorded</span>
}

export function Back({ search }) {
  return <Link className="learner-back" to={'/students' + search}><ArrowLeft size={16} />Student directory</Link>
}

export function StudentState({ query, children }) {
  if (query.isPending) return <div role="status" className="space-y-4">
    <span className="sr-only">Loading student records</span>
    <Skeleton className="h-16" /><Skeleton className="h-72" />
  </div>
  if (query.isError) {
    const status = query.error.response?.status
    if (status === 403) return <Navigate replace to="/403" />
    if (status === 404 || status === 400 || query.error.message === 'Invalid student ID') return <ErrorState title="Student unavailable"
      description="Check the student ID or return to the directory." action={<Back search="" />} />
    return <ErrorState title="Could not load student records" description={errorMessage(query.error)}
      action={<Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}>Retry</Button>} />
  }
  return children
}
