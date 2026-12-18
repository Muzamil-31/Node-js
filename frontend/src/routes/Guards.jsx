import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Spinner, ErrorState } from '@/components/common/Feedback'
import { errorMessage } from '@/services/api'
import { DashboardSkeleton } from '@/components/navigation/DashboardSkeleton'

function Gate({ access }) {
  const { user, restoring, error, retry, retrying } = useAuth()
  if (restoring) return access === 'guest'
    ? <main className="session-center"><Spinner label="Checking session…" /></main>
    : <DashboardSkeleton />
  if (error && access !== 'guest') {
    return <main className="session-center">
      <ErrorState title="Couldn’t restore your session" description={errorMessage(error)}
        action={<button className="auth-link" disabled={retrying} onClick={() => retry()}>Try again</button>} />
    </main>
  }
  if (access === 'guest') return user ? <Navigate replace to="/dashboard" /> : <Outlet />
  if (!user) return <Navigate replace to="/login" />
  if (access === 'admin' && user.role !== 'admin') return <Navigate replace to="/403" />
  return <Outlet />
}

export function ProtectedRoute() { return <Gate access="private" /> }
export function AdminRoute() { return <Gate access="admin" /> }
export function PublicRoute() { return <Gate access="guest" /> }
