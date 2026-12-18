import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { ArrowRight, ArrowLeft, KeyRound, LockKeyhole, Mail, MailCheck, UserRound } from 'lucide-react'
import { schemas } from '@/schemas/auth'
import { auth } from '@/services/authService'
import { errorMessage } from '@/services/api'
import { useAuth } from '@/hooks/useAuth'
import { Field, PasswordField } from '@/components/common/Fields'
import { AnimatedButton } from '@/components/common/Button'
import { Spinner } from '@/components/common/Feedback'

const fields = {
  name: { label: 'Full name', icon: UserRound, placeholder: 'Enter your name', autoComplete: 'name' },
  email: { label: 'Email address', icon: Mail, placeholder: 'you@school.edu', type: 'email', autoComplete: 'email' },
  code: { label: 'Reset code', icon: KeyRound, placeholder: 'Paste the code from your email', autoComplete: 'one-time-code', spellCheck: false },
  password: { label: 'Password', icon: LockKeyhole, placeholder: 'Enter your password', type: 'password', autoComplete: 'current-password' },
  confirmPassword: { label: 'Confirm password', icon: LockKeyhole, placeholder: 'Repeat your password', type: 'password', autoComplete: 'new-password' },
}

function BackLink() {
  return <Link className="auth-link back-link" to="/login"><ArrowLeft size={15} />Back to sign in</Link>
}

export default function AuthForm({ mode, title, description, inputs, submit, pending }) {
  const { accept } = useAuth()
  const [requested, setRequested] = useState(false)
  const heading = useRef(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [requested])
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schemas[mode]), mode: 'onTouched',
  })
  const mutation = useMutation({ mutationFn: auth[mode] })
  const busy = mutation.isPending || isSubmitting
  const login = mode === 'login'
  const forgot = mode === 'forgot'

  async function send(values) {
    try {
      const user = await mutation.mutateAsync(values)
      if (forgot) {
        setRequested(true)
        return
      }
      accept(user)
      toast.success({ login: 'Signed in', register: 'Account created', reset: 'Password reset' }[mode])
    } catch {
      // The mutation error stays inline so the form remains editable.
    }
  }

  if (requested) return <section className="auth-form">
    <title>Check your email · EduManage</title>
    <MailCheck className="text-secondary-foreground" aria-hidden="true" size={32} />
    <h1 tabIndex={-1} ref={heading}>Check your email</h1>
    <p role="status">If the account exists, a reset code will be sent. The code expires in 10 minutes.</p>
    <Link className="auth-submit" to="/reset-password">Enter reset code <ArrowRight size={17} /></Link>
    <button type="button" className="auth-link" onClick={() => setRequested(false)}>Try another email</button>
    <BackLink />
  </section>

  const deliveryError = forgot && [502, 503].includes(mutation.error?.response?.status)
  return <section className="auth-form">
    <title>{title + ' · EduManage'}</title>
    <h1 tabIndex={-1} ref={heading}>{title}</h1>
    <p>{description}</p>
    <form noValidate onSubmit={handleSubmit(send)} aria-busy={busy}>
      {inputs.map(name => {
        const props = fields[name]
        const Control = props.type === 'password' ? PasswordField : Field
        const newPassword = name === 'password' && !login
        return <div className="auth-field" key={name}>
          <Control {...props} {...(newPassword && {
            label: mode === 'reset' ? 'New password' : 'Password',
            placeholder: 'At least 6 characters', autoComplete: 'new-password',
          })} {...register(name)} error={errors[name]?.message} required readOnly={busy} />
          {login && name === 'password' && <Link className="auth-link forgot-link" to="/forgot-password">Forgot password?</Link>}
        </div>
      })}
      {mutation.error && <div role="alert" className="auth-error">
        {deliveryError ? 'Password recovery email is unavailable. Please try again later.' : errorMessage(mutation.error)}
      </div>}
      <AnimatedButton effect="shimmer" type="submit" className="auth-submit" disabled={busy}>
        {busy ? <><Spinner />{pending}</> : <>{submit}<ArrowRight size={17} /></>}
      </AnimatedButton>
    </form>
    {login && <div className="auth-foot">Don’t have an account? <Link className="auth-link" to="/register">Create account</Link></div>}
    {mode === 'register' && <div className="auth-foot">Already have an account? <Link className="auth-link" to="/login">Sign in</Link></div>}
    {forgot && <Link className="auth-link" to="/reset-password">I already have a reset code</Link>}
    {mode === 'reset' && <Link className="auth-link" to="/forgot-password">Request a new code</Link>}
    {(forgot || mode === 'reset') && <BackLink />}
  </section>
}
