import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { sortFields } from '@/utils/studentFilters'
import { StudentAvatar, Grade } from './StudentUI'
import { StudentActions } from './StudentActions'

export function StudentTable({ view, change, admin, search, onDelete }) {
  return <table className="learner-table" aria-label="Student directory">
    <thead><tr>{Object.entries(sortFields).map(([key, label]) => {
      const current = view.sort === key
      const Icon = !current ? ArrowUpDown : view.desc ? ArrowDown : ArrowUp
      return <th scope="col" key={key} aria-sort={current ? (view.desc ? 'descending' : 'ascending') : undefined}>
        <button onClick={() => change({ sort: key, dir: current && !view.desc ? 'desc' : '' })}>
          {label}<Icon size={14} aria-hidden="true" />
        </button>
      </th>
    })}<th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
    <tbody>{view.rows.map(student => <tr key={student._id}>
      <th scope="row"><Link to={'/students/' + student._id + search}>
        <StudentAvatar name={student.name} />
        <span>{student.name}<small>{student.email}</small></span>
      </Link></th>
      <td><span className="card-field">Age</span>{student.age}</td>
      <td><span className="card-field">Course</span>{student.course}</td>
      <td><span className="card-field">GPA</span><Grade value={student.gpa} /></td>
      <td><StudentActions student={student} admin={admin} search={search} onDelete={onDelete} /></td>
    </tr>)}</tbody>
  </table>
}
