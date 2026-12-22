import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { UserRound, Mail, Camera, UserCheck } from 'lucide-react'
import { schemas, avatarError } from '@/schemas/auth'
import { auth } from '@/services/authService'
import { saveAccount, useProfile } from '@/hooks/useProfile'
import { errorMessage } from '@/services/api'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { UserAvatar } from '@/components/users/UserAvatar'
import { RoleBadge, StatusBadge } from '@/components/users/UserStatus'
import { ErrorState, PageHeader, Skeleton } from '@/components/common/Feedback'
import './account.css'

function ProfileContent({ user }) {
  const client = useQueryClient()
  const lock = useRef(false)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [pending, setPending] = useState('')
  const busy = Boolean(pending)
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty } } = useForm({
    resolver: zodResolver(schemas.profile), mode: 'onTouched',
    defaultValues: { name: user.name, email: user.email },
  })

  async function handleProfileSave(values) {
    if (lock.current) return
    lock.current = true
    setPending('profile')
    try {
      const updated = await saveAccount(client, () => auth.updateProfile(values))
      if (!updated) return
      reset({ name: updated.name, email: updated.email })
      toast.success('Profile updated')
    } catch (error) {
      if (error.response?.status === 409) {
        setError('email', { message: 'This email is already registered.' }, { shouldFocus: true })
      } else setError('root.server', { message: errorMessage(error) })
    } finally {
      lock.current = false
      setPending('')
    }
  }

  function clearPreview() {
    setFile(null)
    setPreview(null)
    setUploadError('')
  }

  function selectFile(event) {
    const selected = event.target.files[0]
    event.target.value = ''
    if (!selected || lock.current) return
    clearPreview()
    const message = avatarError(selected)
    if (message) return setUploadError(message)
    const reader = new FileReader()
    lock.current = true
    setPending('preview')
    reader.onload = () => {
      setPreview(reader.result)
      setFile(selected)
    }
    reader.onerror = () => setUploadError('Could not read this image.')
    reader.onloadend = () => {
      lock.current = false
      setPending('')
    }
    reader.readAsDataURL(selected)
  }

  async function upload() {
    if (!file || lock.current) return
    lock.current = true
    setPending('upload')
    setUploadError('')
    try {
      const updated = await saveAccount(client, () => auth.uploadAvatar(file))
      if (!updated) return
      clearPreview()
      toast.success('Avatar updated')
    } catch (error) {
      setUploadError(error.response?.status === 503 ? 'Avatar storage is unavailable.' : errorMessage(error))
    } finally {
      lock.current = false
      setPending('')
    }
  }

  return <>
    <section className="panel learner-profile" aria-label="Profile">
      <header>
        <div className="avatar-upload">
          <UserAvatar name={user.name} avatar={preview || user.avatar} size="xl" />
          <label className="avatar-upload-button" htmlFor="avatar-upload">
            <Camera size={17} aria-hidden="true" /><span className="sr-only">Choose avatar</span>
          </label>
          <input id="avatar-upload" type="file" accept="image/jpeg,image/png,image/webp"
            aria-describedby="avatar-help" onChange={selectFile} disabled={busy} className="sr-only" />
        </div>
        <div><h2>{user.name}</h2><p>{user.email}</p></div>
      </header>
      <div className="cluster avatar-controls" aria-busy={pending === 'upload'}>
        <p id="avatar-help">JPEG, PNG or WebP up to 2 MiB</p>
        {file && <>
          <Button disabled={busy} onClick={upload}>{pending === 'upload' ? 'Uploading…' : 'Upload avatar'}</Button>
          <Button variant="outline" disabled={busy} onClick={clearPreview}>Cancel preview</Button>
        </>}
      </div>
      {uploadError && <p role="alert">{uploadError}</p>}
      <dl className="learner-fields">
        <div><dt>Role</dt><dd><RoleBadge user={user} /></dd></div>
        <div><dt>Status</dt><dd><StatusBadge user={user} /></dd></div>
        <div><dt>User ID</dt><dd>{user.id}</dd></div>
      </dl>
    </section>
    <form className="panel learner-form" noValidate onSubmit={event => handleSubmit(handleProfileSave)(event)} aria-busy={busy}>
      <fieldset>
        <legend>Personal details</legend>
        <Field label="Full name" icon={UserRound} maxLength={50} required autoComplete="name"
          readOnly={busy} error={errors.name?.message} {...register('name')} />
        <Field label="Email address" type="email" icon={Mail} required autoComplete="email"
          readOnly={busy} error={errors.email?.message} {...register('email')} />
      </fieldset>
      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      <footer>
        <Button type="submit" disabled={busy || !isDirty}><UserCheck />
          {pending === 'profile' ? 'Saving…' : 'Save changes'}
        </Button>
      </footer>
    </form>
  </>
}

export default function Profile() {
  const query = useProfile()
  return <div className="account-page">
    <title>Profile · EduManage</title>
    <PageHeader title="Profile" description="Manage your personal details and avatar" />
    {query.isPending ? <div role="status"><span className="sr-only">Loading profile</span><Skeleton className="h-72" /></div>
      : query.isError ? <ErrorState title="Could not load profile" description={errorMessage(query.error)}
        action={<Button onClick={() => query.refetch()} disabled={query.isFetching}>Retry</Button>} />
        : <ProfileContent key={query.data.id} user={query.data} />}
  </div>
}
