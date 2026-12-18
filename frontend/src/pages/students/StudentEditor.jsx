import { useLocation, useParams } from 'react-router-dom'
import { useStudent } from '@/hooks/useStudents'
import { PageHeader } from '@/components/common/Feedback'
import { StudentState, Back } from '@/components/students/StudentUI'
import { StudentForm } from '@/components/students/StudentForm'

export default function StudentEditor() {
  const { id } = useParams()
  const { search } = useLocation()
  const query = useStudent(id)
  const title = id ? 'Edit student' : 'Add student'
  return <div className="learners">
    <title>{title + ' · EduManage'}</title>
    <Back search={search} />
    <PageHeader title={title} description="All fields except GPA are required." />
    {id ? <StudentState query={query}>
      {query.data && <StudentForm key={id} student={query.data} search={search} />}
    </StudentState> : <StudentForm search={search} />}
  </div>
}
