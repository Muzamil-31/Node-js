import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/shadcn/button'
import { sizes } from '@/utils/userFilters'

export function UserPagination({ view, change }) {
  const { page, pages, size, start, total, rows } = view
  return <nav aria-label="User pages" className="learner-pages">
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
