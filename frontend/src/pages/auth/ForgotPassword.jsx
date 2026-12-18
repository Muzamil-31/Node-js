import AuthForm from '@/components/auth/AuthForm'

export default function ForgotPassword() {
  return <AuthForm mode="forgot" title="Forgot password?" description="Enter your account email to request a reset code."
    inputs={['email']} submit="Request reset code" pending="Requesting code…" />
}
