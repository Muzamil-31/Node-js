import { useLocation, useParams } from 'react-router-dom'
import { useStudent } from '@/hooks/useStudents'
import { useAuth } from '@/hooks/useAuth'
import { StudentAvatar, Back, Grade, StudentState } from '@/components/students/StudentUI'
import { DetailActions } from '@/components/students/StudentActions'

export default function StudentDetails() {
  const { id } = useParams()
  const { search } = useLocation()
  const { user } = useAuth()
  const query = useStudent(id)
  const student = query.data
  return <div className="learners">
    <title>Student details · EduManage</title>
    <Back search={search} />
    <StudentState query={query}>
      {student && <article className="panel learner-profile">
        <header>
          <StudentAvatar name={student.name} />
          <div><h1>{student.name}</h1><p>{student.email}</p></div>
          {user.role === 'admin' && <DetailActions student={student} search={search} />}
        </header>
        <dl>
          <div><dt>Course</dt><dd>{student.course}</dd></div>
          <div><dt>Age</dt><dd>{student.age}</dd></div>
          <div><dt>GPA</dt><dd><Grade value={student.gpa} /></dd></div>
          <div><dt>Student ID</dt><dd>{student._id}</dd></div>
        </dl>
      </article>}
    </StudentState>
  </div>
}
