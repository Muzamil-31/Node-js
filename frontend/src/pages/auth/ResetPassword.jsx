import AuthForm from '@/components/auth/AuthForm'

export default function ResetPassword() {
  return <AuthForm mode="reset" title="Reset your password" description="Use the single-use code from your email within 10 minutes."
    inputs={['code', 'password', 'confirmPassword']} submit="Reset password" pending="Resetting password…" />
}
