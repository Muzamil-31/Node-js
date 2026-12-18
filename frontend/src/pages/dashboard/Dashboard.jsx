import { lazy, Suspense, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useDashboard } from '@/hooks/useDashboard'
import { EmptyState } from '@/components/common/Feedback'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { DashboardStats, AccountStats } from '@/components/dashboard/DashboardStats'
import { DashboardLoading, LoadError } from '@/components/dashboard/DashboardLoading'
import { StudentPreview } from '@/components/dashboard/StudentPreview'
import { QuickActions } from '@/components/dashboard/QuickActions'
import './analytics.css'

const CourseChart = lazy(() => import('@/components/dashboard/CourseChart'))
const GPAChart = lazy(() => import('@/components/dashboard/GPAChart'))

export default function Dashboard() {
  const { user } = useAuth()
  const { students, metrics, total, active } = useDashboard()
  const [selection, setSelection] = useState(null)
  // An updated dataset invalidates the selected count and course labels.
  const filter = selection?.metrics === metrics ? selection?.filter : null
  function select(next) {
    const same = next.course ? next.course === filter?.course : next.band === filter?.band
    setSelection(same ? null : { metrics, filter: next })
  }
  const admin = user.role === 'admin'
  const ready = students.isSuccess && metrics.total > 0
  return <div className="analytics">
    <title>Overview · EduManage</title>
    <DashboardHeader name={user.name} />
    {students.isPending ? <DashboardLoading /> :
      students.isError ? <LoadError label="student overview" query={students} /> :
        <>
          <DashboardStats metrics={metrics} />
          {ready ? <Suspense fallback={<DashboardLoading charts />}>
            <div className="plots">
              <CourseChart metrics={metrics} filter={filter} select={select} />
              <GPAChart metrics={metrics} filter={filter} select={select} />
            </div>
          </Suspense> : <section className="panel analytics-panel">
            <EmptyState title="No students yet" description="Charts and directory entries will appear when students are added." />
          </section>}
        </>}
    <div className={ready ? 'directory-grid' : 'directory-grid compact-grid'}>
      {ready && <StudentPreview rows={students.data} filter={filter} clear={() => setSelection(null)} />}
      <div className="analytics-side">
        {admin && <AccountStats total={total} active={active} />}
        <QuickActions role={user.role} />
      </div>
    </div>
  </div>
}
