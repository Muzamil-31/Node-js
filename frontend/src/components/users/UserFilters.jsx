import { Search } from 'lucide-react'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { roleOptions, statusOptions, sortFields } from '@/utils/userFilters'

export function UserFilters({ view, change, clear }) {
  const Direction = view.desc ? '▲' : '▼'
  return <div className="learner-filters" role="search" aria-label="Filter users">
    <Field type="search" label="Name" icon={Search} placeholder="Exact name" hint="Matches exactly" value={view.name}
      onChange={event => change({ name: event.target.value })} />
    <Field type="search" label="Email" icon={Search} placeholder="Exact email" hint="Matches exactly" value={view.email}
      onChange={event => change({ email: event.target.value })} />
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
      <Button variant="outline" aria-label={view.desc ? 'Ascending, switch to descending' : 'Descending, switch to ascending'}
        onClick={() => change({ dir: view.desc ? '' : 'desc' })}>
        <span aria-hidden="true">{Direction}</span>
      </Button>
    </div>
    <Button variant="ghost" onClick={clear}>Clear filters</Button>
  </div>
}
