import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Shield, Eye, EyeOff, LockKeyhole, Monitor, Moon, Sun, LogOut, Info } from 'lucide-react'
import { schemas } from '@/schemas/auth'
import { auth } from '@/services/authService'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { errorMessage } from '@/services/api'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { Switch } from '@/components/ui/shadcn/switch'
import { PageHeader } from '@/components/common/Feedback'
import { SwitchLabel } from '@/components/ui/shadcn/switch'
import * as Dialog from '@/components/ui/shadcn/alert-dialog'

export default function Settings() {
  const { user, setUser } = useAuth()
  const { theme, setTheme } = useTheme()
  const [saving, setSaving] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const passwordForm = useForm({
    resolver: zodResolver(schemas.changePassword),
    mode: 'onTouched',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  async function handlePasswordSave(values) {
    setSaving(true)
    try {
      await auth.updatePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword })
      toast.success('Password changed')
      passwordForm.reset()
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleLogout() {
    setLogoutOpen(false)
    try {
      await auth.logout()
      setUser(null)
      toast.success('Logged out')
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  const themes = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ]

  return <div className="learners">
    <title>Settings · EduManage</title>
    <PageHeader title="Settings" description="Manage your account preferences and security" />

    <section className="panel" aria-label="Theme preference">
      <h2 className="section-head">Appearance</h2>
      <div className="learner-form" style={{ gap: 16 }}>
        <fieldset style={{ display: 'grid', gap: 16 }}>
          <legend>Theme</legend>
          <div className="theme-options" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
            {themes.map(({ value, icon: Icon, label }) => (
              <button
                key={value}
                type="button"
                className={`theme-option ${theme === value ? 'active' : ''}`}
                onClick={() => setTheme(value)}
                aria-pressed={theme === value}
                style={{
                  padding: '16px', borderRadius: 12, border: `2px solid ${theme === value ? 'var(--primary)' : 'var(--border)'}`,
                  background: theme === value ? 'color-mix(in srgb, var(--primary) 10%, var(--card))' : 'var(--card)',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  transition: 'border-color var(--fast), background var(--fast), transform var(--fast)',
                }}
              >
                <Icon size={24} style={{ color: theme === value ? 'var(--primary)' : 'var(--muted-foreground)' }} />
                <span style={{ fontWeight: 550 }}>{label}</span>
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </section>

    <section className="panel" aria-label="Change password">
      <h2 className="section-head">Password</h2>
      <form className="learner-form" onSubmit={passwordForm.handleSubmit(handlePasswordSave)} aria-busy={saving}>
        <fieldset>
          <legend>Change password</legend>
          <div style={{ position: 'relative' }}>
            <Field
              label="Current password"
              type={showCurrentPassword ? 'text' : 'password'}
              icon={LockKeyhole}
              {...passwordForm.register('currentPassword')}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
              aria-pressed={showCurrentPassword}
            >
              {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div style={{ position: 'relative' }}>
            <Field
              label="New password"
              type={showNewPassword ? 'text' : 'password'}
              icon={LockKeyhole}
              hint="At least 6 characters, max 72 bytes"
              {...passwordForm.register('newPassword')}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowNewPassword(!showNewPassword)}
              aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
              aria-pressed={showNewPassword}
            >
              {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <Field
            label="Confirm new password"
            type={showNewPassword ? 'text' : 'password'}
            icon={LockKeyhole}
            {...passwordForm.register('confirmPassword')}
          />
        </fieldset>
        <footer>
          <Button type="submit" className="learner-primary" disabled={saving}>
            <Shield size={16} aria-hidden="true" />
            {saving ? 'Updating…' : 'Change password'}
          </Button>
        </footer>
      </form>
    </section>

    <section className="panel" aria-label="Account information">
      <h2 className="section-head">Account information</h2>
      <dl className="learner-fields" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <div><dt>Name</dt><dd>{user?.name}</dd></div>
        <div><dt>Email</dt><dd>{user?.email}</dd></div>
        <div><dt>Role</dt><dd><span className="badge" data-tone="info">{user?.role === 'admin' ? 'Administrator' : 'Regular user'}</span></dd></div>
        <div><dt>User ID</dt><dd>{user?.id}</dd></div>
      </dl>
    </section>

    <section className="panel" aria-label="Danger zone">
      <h2 className="section-head" style={{ color: 'var(--destructive)' }}>
        <Info size={18} aria-hidden="true" style={{ color: 'var(--destructive)' }} />
        Danger zone
      </h2>
      <p style={{ color: 'var(--muted-foreground)', marginBottom: 16 }}>
        Once you log out, you will need to sign in again to access your account.
      </p>
      <Button variant="outline" onClick={() => setLogoutOpen(true)} style={{ color: 'var(--destructive)', borderColor: 'var(--destructive)' }}>
        <LogOut size={16} aria-hidden="true" />
        Log out
      </Button>

      <Dialog.AlertDialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <Dialog.AlertDialogContent className="wrap-anywhere">
          <Dialog.AlertDialogHeader>
            <Dialog.AlertDialogTitle>Log out?</Dialog.AlertDialogTitle>
            <Dialog.AlertDialogDescription>
              You will be signed out of your account. You will need to enter your credentials to sign in again.
            </Dialog.AlertDialogDescription>
          </Dialog.AlertDialogHeader>
          <Dialog.AlertDialogFooter>
            <Dialog.AlertDialogCancel>Cancel</Dialog.AlertDialogCancel>
            <Dialog.AlertDialogAction variant="destructive" onClick={handleLogout}>
              Log out
            </Dialog.AlertDialogAction>
          </Dialog.AlertDialogFooter>
        </Dialog.AlertDialogContent>
      </Dialog.AlertDialog>
    </section>
  </div>
}