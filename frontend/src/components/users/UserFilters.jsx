import { useState } from 'react'
import { schemas } from '@/schemas/auth'
import { Search } from 'lucide-react'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { roleOptions, statusOptions, sortFields } from '@/utils/userFilters'

export function UserFilters({ view, change, clear }) {
  const Direction = view.desc ? '▼' : '▲'
  const [error, setError] = useState('')
  function apply(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = form.get('name').trim()
    const email = form.get('email').trim()
    if (email && !schemas.forgot.safeParse({ email }).success) {
      setError('Enter the complete email address.')
      return
    }
    setError('')
    change({ name, email: email.toLowerCase() })
  }
  return <form noValidate onSubmit={apply} className="learner-filters user-filters" role="search" aria-label="Filter users">
    <Field type="search" label="Name" icon={Search} placeholder="Exact name" hint="Matches exactly" name="name" maxLength={50} defaultValue={view.name} />
    <Field type="search" label="Email" icon={Search} placeholder="Exact email" hint="Matches exactly" name="email" error={error} defaultValue={view.email} />
    <label>Role<select value={view.role} onChange={event => change({ role: event.target.value })}>
      {Object.entries(roleOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <label>Status<select value={view.isActive} onChange={event => change({ isActive: event.target.value })}>
      {Object.entries(statusOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
    <div className="mobile-sort">
      <label>Sort by<select value={view.sort} onChange={event => change({ sort: event.target.value, dir: '' })}>
        {Object.entries(sortFields).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <Button variant="outline" type="button" aria-label={view.desc ? 'Descending, switch to ascending' : 'Ascending, switch to descending'}
        onClick={() => change({ dir: view.desc ? '' : 'desc' })}>
        <span aria-hidden="true">{Direction}</span>
      </Button>
    </div>
    <div className="cluster user-filter-actions">
      <Button type="submit"><Search aria-hidden="true" />Search</Button>
      <Button type="reset" variant="outline" onClick={() => { setError(''); clear() }}>Clear filters</Button>
    </div>
  </form>
}
