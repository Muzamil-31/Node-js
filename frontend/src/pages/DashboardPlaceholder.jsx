import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/Feedback'

export default function DashboardPlaceholder({ page }) {
  const Icon = page.icon
  return <>
    <title>{page.title + ' · EduManage'}</title>
    <PageHeader title={page.title} />
    <section className="panel reserved-page">
      <span className="icon-tile"><Icon size={26} aria-hidden="true" /></span>
      <h2>Coming soon</h2>
      <p>This is a temporary placeholder for {page.title.toLowerCase()}.</p>
      <Link className="auth-link" to="/dashboard">Back to overview</Link>
    </section>
  </>
}
