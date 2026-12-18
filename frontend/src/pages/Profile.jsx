import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { UserRound, Mail, Camera, Shield, UserCheck, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { schemas } from '@/schemas/auth'
import { auth } from '@/services/authService'
import { useAuth } from '@/hooks/useAuth'
import { sessionKey } from '@/config/session'
import { makeQueryClient } from '@/config/session'
import { QueryClientProvider } from '@tanstack/react-query'
import { errorMessage } from '@/services/api'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { Switch } from '@/components/ui/shadcn/switch'
import { UserAvatar } from '@/components/users/UserAvatar'
import { RoleBadge, StatusBadge } from '@/components/users/UserStatus'
import { PageHeader } from '@/components/common/Feedback'

function ProfileContent() {
  const { user, setUser } = useAuth()
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  // Profile form
  const profileForm = useForm({
    resolver: zodResolver(schemas.profile),
    mode: 'onTouched',
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
    },
  })

  // Password form
  const passwordForm = useForm({
    resolver: zodResolver(schemas.changePassword),
    mode: 'onTouched',
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  async function handleProfileSave(values) {
    setSaving(true)
    try {
      const updated = await auth.updateProfile(values)
      setUser(updated)
      toast.success('Profile updated')
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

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

  async function handleAvatarUpload(file) {
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File must be less than 2 MB')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Supported formats: JPEG, PNG, WebP')
      return
    }

    setUploading(true)
    try {
      const updated = await auth.uploadAvatar(file, progress => {
        // Progress handling if needed
      })
      setUser(updated)
      setAvatarPreview(null)
      toast.success('Avatar updated')
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setUploading(false)
    }
  }

  function handleFileSelect(event) {
    const file = event.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File must be less than 2 MB')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Supported formats: JPEG, PNG, WebP')
      return
    }
    const reader = new FileReader()
    reader.onload = e => setAvatarPreview(e.target.result)
    reader.readAsDataURL(file)
  }

  function clearAvatarPreview() {
    setAvatarPreview(null)
  }

  const client = makeQueryClient()

  return (
    <QueryClientProvider client={client}>
      <div className="learners">
        <title>Profile · EduManage</title>
        <PageHeader title="Profile" description="Manage your personal details and avatar" />
        <section className="panel learner-profile" aria-label="Profile">
          <header>
            <div className="avatar-upload" style={{ position: 'relative', display: 'inline-flex' }}>
              {avatarPreview ? (
                <UserAvatar name={user?.name} avatar={avatarPreview} size="xl" />
              ) : (
                <UserAvatar name={user?.name} avatar={user?.avatar} size="xl" />
              )}
              <label className="avatar-upload-button" htmlFor="avatar-upload">
                <Camera size={18} aria-hidden="true" />
                <span className="sr-only">Change avatar</span>
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                disabled={uploading}
                className="sr-only"
              />
              {avatarPreview && (
                <button
                  type="button"
                  className="avatar-remove-button"
                  onClick={clearAvatarPreview}
                  disabled={uploading}
                  aria-label="Remove avatar preview"
                >
                  <EyeOff size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            <div>
              <h1>{user?.name}</h1>
              <p>{user?.email}</p>
            </div>
          </header>

          <dl className="learner-fields">
            <div><dt>Role</dt><dd><RoleBadge user={user} /></dd></div>
            <div><dt>Status</dt><dd><StatusBadge user={user} /></dd></div>
            <div><dt>User ID</dt><dd>{user?.id}</dd></div>
          </dl>
        </section>

        <section className="panel" aria-label="Edit profile">
          <h2 className="section-head">Personal details</h2>
          <form className="learner-form" onSubmit={profileForm.handleSubmit(handleProfileSave)} aria-busy={saving}>
            <fieldset>
              <legend>Profile information</legend>
              <Field label="Full name" icon={UserRound} maxLength={50} {...profileForm.register('name')} />
              <Field label="Email address" type="email" icon={Mail} {...profileForm.register('email')} />
            </fieldset>
            <footer>
              <Button type="submit" className="learner-primary" disabled={saving}>
                <UserCheck size={16} aria-hidden="true" />
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </footer>
          </form>
        </section>

        <section className="panel" aria-label="Change password">
          <h2 className="section-head">Change password</h2>
          <form className="learner-form" onSubmit={passwordForm.handleSubmit(handlePasswordSave)} aria-busy={saving}>
            <fieldset>
              <legend>Password security</legend>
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
      </div>
    </QueryClientProvider>
  )
}

export default function Profile() {
  return <ProfileContent />
}