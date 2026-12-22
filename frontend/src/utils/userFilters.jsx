export const sizes = [10, 25, 50]
export const sortFields = { name: 'Name', email: 'Email', role: 'Role', isActive: 'Status' }
export const roleOptions = { '': 'All roles', admin: 'Administrators', user: 'Regular users' }
export const statusOptions = { '': 'All statuses', true: 'Active', false: 'Inactive' }

export function changeParams(params, patch) {
  const next = new URLSearchParams(params)
  if (!Object.hasOwn(patch, 'page')) next.delete('page')
  for (const [key, value] of Object.entries(patch)) {
    if (value === '' || value === null || value === undefined) next.delete(key)
    else next.set(key, value)
  }
  return next
}

export function parseFilters(params) {
  const sort = Object.hasOwn(sortFields, params.get('sort')) ? params.get('sort') : 'name'
  const requested = Number(params.get('page'))
  const size = sizes.includes(Number(params.get('size'))) ? Number(params.get('size')) : sizes[0]
  return {
    name: params.get('name') || '',
    email: params.get('email') || '',
    role: ['admin', 'user'].includes(params.get('role')) ? params.get('role') : '',
    isActive: params.get('isActive') === 'true' || params.get('isActive') === 'false' ? params.get('isActive') : '',
    sort,
    desc: params.get('dir') === 'desc',
    size,
    page: Number.isSafeInteger(requested) && requested > 0 && requested <= 1000000 ? requested : 1,
  }
}

export function toListParams({ page, size, name, email, role, isActive, sort, desc }) {
  const params = { page: String(page), limit: String(size) }
  if (name) params.name = name
  if (email) params.email = email
  if (role) params.role = role
  if (isActive) params.isActive = isActive
  if (sort) params.sort = desc ? '-' + sort : sort
  return params
}
