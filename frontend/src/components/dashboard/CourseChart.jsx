import { Hint } from '@/components/common/Overlays'

export default function CourseChart({ metrics: { courses, total }, filter, select }) {
  return <section className="panel analytics-panel">
    <h2>Students by course</h2>
    <p>Select a course to filter the directory.</p>
    <div className="course-bars">
      {courses.map(({ label, count }) => <Hint key={label}
        text={label + ' · ' + count + ' of ' + total + ' (' + (100 * count / total).toFixed(1) + '%)'}>
        <button aria-pressed={filter?.course === label}
          onClick={() => select({ course: label, count, label })}>
          <span>{label}</span><b>{count}</b>
          <span className="course-track"><i style={{ width: count / courses[0].count * 100 + '%' }} /></span>
        </button>
      </Hint>)}
    </div>
  </section>
}
