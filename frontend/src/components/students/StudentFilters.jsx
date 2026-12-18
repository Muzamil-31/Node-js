import { Search, ChevronLeft, ChevronRight, ArrowDownAZ, ArrowUpAZ } from 'lucide-react'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { ranges, sizes, sortFields } from '@/utils/studentFilters'

export function StudentFilters({ view, courses, change, clear }) {
  const Direction = view.desc ? ArrowUpAZ : ArrowDownAZ
  return <div className="learner-filters" role="search" aria-label="Filter students">
    <Field type="search" label="Search" icon={Search} placeholder="Name or email" value={view.q}
      onChange={event => change({ q: event.target.value })} />
    <label>Course<select value={view.course} onChange={event => change({ course: event.target.value })}>
      <option value="">All courses</option>
      {view.course && !courses.includes(view.course) && <option>{view.course}</option>}
      {courses.map(course => <option key={course}>{course}</option>)}
    </select></label>
    <label>GPA range<select value={view.range} onChange={event => change({ range: event.target.value })}>
      <option value="">Any GPA</option>
      {Object.entries(ranges).map(([key, text]) => <option value={key} key={key}>{text}</option>)}
    </select></label>
    <div className="mobile-sort">
      <label>Sort by<select value={view.sort} onChange={event => change({ sort: event.target.value, dir: '' })}>
        {Object.entries(sortFields).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
      </select></label>
      <Button variant="outline" aria-label={view.desc ? 'Descending, switch to ascending' : 'Ascending, switch to descending'}
        onClick={() => change({ dir: view.desc ? '' : 'desc' })}><Direction /></Button>
    </div>
    <Button variant="ghost" onClick={clear}>Clear filters</Button>
  </div>
}

export function StudentPagination({ view, change }) {
  const { page, pages, size, start, total, rows } = view
  return <nav aria-label="Student pages" className="learner-pages">
    <span role="status">{start + 1}–{start + rows.length} of {total}</span>
    <label>Rows<select value={size} onChange={event => change({ size: event.target.value })}>
      {sizes.map(n => <option key={n}>{n}</option>)}
    </select></label>
    <div className="cluster">
      <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={page === 1}
        onClick={() => change({ page: page - 1 })}><ChevronLeft /></Button>
      <span>{page} / {pages}</span>
      <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={page === pages}
        onClick={() => change({ page: page + 1 })}><ChevronRight /></Button>
    </div>
  </nav>
}
