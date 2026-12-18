import { Skeleton } from '@/components/common/Feedback'

export function DashboardSkeleton() {
  return <div role="status" className="min-h-screen p-6 md:p-10">
    <span className="sr-only">Checking session…</span>
    <div aria-hidden="true" className="mx-auto grid max-w-5xl gap-5">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </div>
  </div>
}
