import { GraduationCap, BookOpen, Award, ClipboardList, Users, UserCheck } from 'lucide-react'
import { StatCard } from '@/components/common/StatCard'
import { Skeleton } from '@/components/common/Feedback'
import { LoadError } from './DashboardLoading'

export function DashboardStats({ metrics }) {
  return <section className="metrics" aria-label="Student statistics">
    <StatCard icon={GraduationCap} label="Total students" value={metrics.total} />
    <StatCard icon={Award} label="Average GPA" value={metrics.average} decimals={2} />
    <StatCard icon={BookOpen} label="Total courses" value={metrics.courses.length} />
    <StatCard icon={ClipboardList} label="Without GPA" value={metrics.missing} />
  </section>
}

export function AccountStats({ total, active }) {
  return <section className="account-stats" aria-label="Account statistics">
    {[[total, 'Total users', Users], [active, 'Active users', UserCheck]].map(([query, label, icon]) =>
      query.isPending ? <div key={label} role="status"><span className="sr-only">Loading {label}</span>
        <Skeleton className="h-28" /></div> :
        query.isError ? <LoadError key={label} label={label.toLowerCase()} query={query} /> :
          <StatCard key={label} icon={icon} label={label} value={query.data} />)}
  </section>
}
