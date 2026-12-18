import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

export default function Unauthorized() {
  return <main className="session-center">
    <title>Access denied · EduManage</title>
    <section className="panel session-card">
      <ShieldAlert aria-hidden="true" size={36} />
      <h1>Access denied</h1>
      <p>403 · Your account doesn’t have permission to view this page.</p>
      <Link to="/dashboard" className="auth-link">Return to your workspace</Link>
    </section>
  </main>
}
