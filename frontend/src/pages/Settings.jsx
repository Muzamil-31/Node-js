import { useRef } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Shield, LockKeyhole, Monitor, Moon, Sun, LogOut } from 'lucide-react'
import { schemas } from '@/schemas/auth'
import { auth } from '@/services/authService'
import { useAuth } from '@/hooks/useAuth'
import { saveAccount } from '@/hooks/useProfile'
import { useTheme } from '@/hooks/useTheme'
import { errorMessage } from '@/services/api'
import { PasswordField } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { PageHeader } from '@/components/common/Feedback'
import { RoleBadge } from '@/components/users/UserStatus'
import './account.css'

const themes = [['light', Sun, 'Light'], ['dark', Moon, 'Dark'], ['system', Monitor, 'System']]

function PasswordForm() {
  const client = useQueryClient()
  const lock = useRef(false)
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schemas.changePassword), mode: 'onTouched',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  async function save(values) {
    if (lock.current) return
    lock.current = true
    try {
      const updated = await saveAccount(client, () => auth.updatePassword(values))
      if (!updated) return
      reset()
      toast.success('Password changed. Other sessions have been revoked.')
    } catch (error) {
      if (error.response?.status === 401 && error.response.data?.message === 'Password is incorrect') {
        setError('currentPassword', { message: 'Current password is incorrect.' }, { shouldFocus: true })
      } else setError('root.server', { message: errorMessage(error) })
    } finally {
      lock.current = false
    }
  }
  const field = name => ({ ...register(name), required: true, readOnly: isSubmitting,
    error: errors[name]?.message, autoComplete: name === 'currentPassword' ? 'current-password' : 'new-password' })

  return <form className="panel learner-form" noValidate onSubmit={event => handleSubmit(save)(event)} aria-busy={isSubmitting}>
    <fieldset className="password-fields">
      <legend>Change password</legend>
      <PasswordField label="Current password" icon={LockKeyhole} {...field('currentPassword')} />
      <PasswordField label="New password" icon={LockKeyhole} hint="At least 6 characters, up to 72 bytes."
        {...field('newPassword')} />
      <PasswordField label="Confirm new password" icon={LockKeyhole} {...field('confirmPassword')} />
    </fieldset>
    {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
    <footer>
      <Button type="submit" disabled={isSubmitting}><Shield />{isSubmitting ? 'Updating…' : 'Change password'}</Button>
    </footer>
  </form>
}

export default function Settings({ page }) {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()
  const { requestLogout } = useOutletContext()
  if (page.path === '/settings/password') return <div className="account-page">
    <title>Change password · EduManage</title>
    <PageHeader title="Password security" description="Changing your password signs you out on other devices." />
    <PasswordForm />
    <Link to="/settings" className="learner-back">Back to settings</Link>
  </div>

  return <div className="account-page">
    <title>Settings · EduManage</title>
    <PageHeader title="Settings" description="Manage your account preferences and security" />
    <section className="panel" aria-label="Theme preference">
      <h2 className="section-head">Appearance</h2>
      <div className="theme-options" role="group" aria-label="Theme on this device">
        {themes.map(([value, Icon, label]) =>
          <button key={value} type="button" className="theme-option" onClick={() => setTheme(value)}
            aria-pressed={theme === value}>
            <Icon size={24} aria-hidden="true" />{label}
          </button>)}
      </div>
    </section>
    <section className="panel" aria-label="Account information">
      <h2>Account information</h2>
      <dl className="learner-fields">
        <div><dt>Name</dt><dd>{user.name}</dd></div>
        <div><dt>Email</dt><dd>{user.email}</dd></div>
        <div><dt>Role</dt><dd><RoleBadge user={user} /></dd></div>
        <div><dt>User ID</dt><dd>{user.id}</dd></div>
      </dl>
      <div className="security-link"><Link to="/profile">Edit profile</Link></div>
    </section>
    <section className="panel" aria-label="Security">
      <h2>Account security</h2>
      <p>Changing your password ends other sessions. Signing out ends this session only.</p>
      <div className="security-link">
        <Link to="/settings/password">Change password</Link>
        <Button variant="outline" onClick={event => requestLogout(event.currentTarget)}><LogOut />Sign out</Button>
      </div>
    </section>
  </div>
}
