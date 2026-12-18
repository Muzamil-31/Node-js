import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { previewRows, validGPA } from '@/utils/dashboardMetrics'

export function StudentPreview({ rows, filter, clear }) {
  const preview = previewRows(rows, filter)
  return <section className="panel analytics-panel directory" id="directory">
    <div className="row-title"><h2>Student directory</h2>
      <Link to="/students">View all <ArrowRight size={15} /></Link></div>
    <div className="preview-summary" role="status">
      Showing {preview.length} of {filter?.count ?? rows.length}
      {filter && <> · {filter.label} <button onClick={clear}>Clear filter</button></>}
    </div>
    <table aria-label="Student preview">
      <thead><tr><th>Student</th><th>Course</th><th>GPA</th></tr></thead>
      <tbody>{preview.map(row => <tr key={row._id}>
        <td><Link to={'/students/' + encodeURIComponent(row._id)}>
          <span aria-hidden="true">{row.name.trim().slice(0, 1).toUpperCase()}</span>{row.name}</Link></td>
        <td>{row.course}</td><td>{validGPA(row.gpa) ? row.gpa.toFixed(2) : '—'}</td>
      </tr>)}</tbody>
    </table>
  </section>
}
