import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Check, Mail, UserRound, Shield, LockKeyhole } from 'lucide-react'
import { userCreateSchema, userEditSchema } from '@/schemas/user'
import { useUserMutation } from '@/hooks/useUsers'
import { errorMessage } from '@/services/api'
import { Field } from '@/components/common/Fields'
import { Button } from '@/components/ui/shadcn/button'
import { Switch } from '@/components/ui/shadcn/switch'

export function UserForm({ user, search }) {
  const navigate = useNavigate()
  const isEdit = Boolean(user)
  const { submit, busy } = useUserMutation()
  const schema = isEdit ? userEditSchema : userCreateSchema
  const { register, handleSubmit, setError, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: isEdit ? { name: user.name, email: user.email } : {
      name: user?.name ?? '',
      email: user?.email ?? '',
      role: user?.role ?? 'user',
      isActive: user?.isActive ?? true,
      password: '',
    },
  })
  function save(values) {
    submit({ operation: isEdit ? 'update' : 'create', id: user?._id, values }, {
      onSuccess: saved => {
        if (!saved) return
        toast.success(isEdit ? 'User updated' : 'User created')
        navigate('/users/' + saved._id + search, { replace: true })
      },
      onError: error => {
        const status = error.response?.status
        if (status === 403) return navigate('/403', { replace: true })
        if (status === 409) return setError('email', { message: 'This email is already registered.' }, { shouldFocus: true })
        setError('root.server', { message: errorMessage(error) })
      },
    })
  }
  const field = name => ({ ...register(name), error: errors[name]?.message, readOnly: busy, required: true })
  return <form className="panel learner-form" noValidate onSubmit={handleSubmit(save)} aria-busy={busy}>
    <fieldset>
      <legend>Personal details</legend>
      <Field label="Full name" icon={UserRound} maxLength={50} {...field('name')} />
      <Field label="Email address" type="email" icon={Mail} {...field('email')} />
      {!isEdit && <Field label="Password" type="password" icon={LockKeyhole} minLength={6} maxLength={72} {...field('password')} />}
    </fieldset>
    <fieldset>
      <legend>Account settings</legend>
      {isEdit ? (
        <Field label="Role" icon={Shield} value={user.role} readOnly />
      ) : (
        <label>Role<select {...field('role')}>
          <option value="user">Regular user</option>
          <option value="admin">Administrator</option>
        </select></label>
      )}
      {!isEdit && <Controller name="isActive" control={control} render={({ field }) =>
        <div className="cluster">
          <Switch id="isActive" checked={field.value} onCheckedChange={field.onChange} disabled={busy} />
          <label htmlFor="isActive">Active</label>
        </div>} />}
    </fieldset>
    {errors.root?.server && <p className="text-destructive" role="alert">{errors.root.server.message}</p>}
    <footer>
      {!busy && <Button asChild variant="outline"><Link to={'/users' + (user ? '/' + user._id : '') + search}>Cancel</Link></Button>}
      <Button type="submit" className="learner-primary" disabled={busy}><Check />
        {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create user'}
      </Button>
    </footer>
  </form>
}
