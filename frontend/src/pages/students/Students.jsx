import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Award, BookOpen, GraduationCap, Plus } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useStudents } from '@/hooks/useStudents'
import { dashboardMetrics } from '@/utils/dashboardMetrics'
import { directory, changeParams } from '@/utils/studentFilters'
import { EmptyState, PageHeader } from '@/components/common/Feedback'
import { Button } from '@/components/ui/shadcn/button'
import { StudentState } from '@/components/students/StudentUI'
import { StudentFilters, StudentPagination } from '@/components/students/StudentFilters'
import { StudentTable } from '@/components/students/StudentTable'
import { DeleteStudent } from '@/components/students/StudentActions'

export default function Students() {
  const query = useStudents()
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const [target, setTarget] = useState(null)
  const admin = user.role === 'admin'
  const search = params.size ? '?' + params.toString() : ''
  const metrics = useMemo(() => dashboardMetrics(query.data ?? []), [query.data])
  const view = useMemo(() => directory(query.data ?? [], params), [query.data, params])
  const courses = useMemo(() => metrics.courses.map(item => item.label)
    .sort((a, b) => a.localeCompare(b)), [metrics])
  function change(patch) {
    setParams(changeParams(params, patch), { replace: true, preventScrollReset: true })
  }
  function clear() { change({ q: '', course: '', range: '' }) }

  return <div className="learners">
    <title>Students · EduManage</title>
    <PageHeader title="Students" description="Student directory and academic records"
      actions={admin && <Button asChild className="learner-primary">
        <Link to={'/students/new' + search}><Plus />Add student</Link>
      </Button>} />
    <StudentState query={query}>
      <div className="learner-summary">
        {[[GraduationCap, 'Students', metrics.total], [BookOpen, 'Courses', metrics.courses.length],
          [Award, 'Average GPA', metrics.average?.toFixed(2) ?? '—']].map(([Icon, label, value]) =>
          <div className="panel" key={label}><span className="icon-tile"><Icon size={19} /></span>
            <div><p>{label}</p><strong>{value}</strong></div></div>)}
      </div>
      <section className="panel learner-results" aria-label="Directory">
        <StudentFilters view={view} courses={courses} change={change} clear={clear} />
        {!metrics.total ? <EmptyState title="No students yet" description="Student records will appear here." /> :
          !view.total ? <EmptyState title="No matching students" description="Try a different name, email or filter."
            action={<Button variant="outline" onClick={clear}>Show all students</Button>} /> :
            <>
              <StudentTable view={view} admin={admin} search={search} change={change}
                onDelete={(student, origin) => setTarget({ student, origin })} />
              <StudentPagination view={view} change={change} />
            </>}
      </section>
    </StudentState>
    {admin && target && <DeleteStudent {...target} onClose={() => setTarget(null)} onDeleted={() => setTarget(null)} />}
  </div>
}
