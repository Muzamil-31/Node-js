import { courseName, validGPA } from './dashboardMetrics'

export const sortFields = { name: 'Name', age: 'Age', course: 'Course', gpa: 'GPA' }
export const sizes = [10, 25, 50]
export const ranges = { low: 'Below 2', mid: '2 to below 3', high: '3 to 4', missing: 'No GPA' }
const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

export function changeParams(params, patch) {
  const next = new URLSearchParams(params)
  if (!Object.hasOwn(patch, 'page')) next.delete('page')
  for (const [key, value] of Object.entries(patch)) {
    if (value === '' || value === null) next.delete(key)
    else next.set(key, value)
  }
  return next
}

export function directory(rows, params) {
  const q = params.get('q') || ''
  const term = q.trim().toLowerCase()
  const course = params.get('course') || ''
  const range = Object.hasOwn(ranges, params.get('range')) ? params.get('range') : ''
  const sort = Object.hasOwn(sortFields, params.get('sort')) ? params.get('sort') : 'name'
  const desc = params.get('dir') === 'desc'
  const size = sizes.includes(Number(params.get('size'))) ? Number(params.get('size')) : sizes[0]
  const filtered = rows.filter(row => {
    if (term && !row.name.toLowerCase().includes(term) && !row.email.toLowerCase().includes(term)) return false
    if (course && courseName(row.course).toLowerCase() !== courseName(course).toLowerCase()) return false
    if (!range) return true
    if (!validGPA(row.gpa)) return range === 'missing'
    return range === (row.gpa < 2 ? 'low' : row.gpa < 3 ? 'mid' : 'high')
  })
  filtered.sort((a, b) => {
    if (sort === 'gpa' && (!validGPA(a.gpa) || !validGPA(b.gpa))) {
      return Number(validGPA(b.gpa)) - Number(validGPA(a.gpa))
    }
    const diff = sort === 'age' || sort === 'gpa' ? a[sort] - b[sort] : collator.compare(a[sort], b[sort])
    return desc ? -diff : diff
  })
  const total = filtered.length
  const pages = Math.max(1, Math.ceil(total / size))
  const requested = Number(params.get('page'))
  const page = Number.isSafeInteger(requested) ? Math.min(pages, Math.max(1, requested)) : 1
  const start = (page - 1) * size
  return { q, course, range, sort, desc, size, total, pages, page, start, rows: filtered.slice(start, start + size) }
}
