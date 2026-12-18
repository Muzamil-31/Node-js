import { Skeleton, ErrorState } from '@/components/common/Feedback'
import { Button } from '@/components/ui/shadcn/button'

export function DashboardLoading({ charts = false }) {
  return <div role="status">
    <span className="sr-only">Loading {charts ? 'charts' : 'student overview'}</span>
    {!charts && <div className="metrics mb-4">
      {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28" />)}
    </div>}
    <div className="plots"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
  </div>
}

export function LoadError({ label, query }) {
  return <ErrorState title={'Could not load ' + label}
    description="Please try again."
    action={<Button variant="outline" size="sm" disabled={query.isFetching}
      onClick={() => query.refetch()}>Retry</Button>} />
}
