import AuthForm from '@/components/auth/AuthForm'

export default function Login() {
  return <AuthForm mode="login" title="Welcome back" description="Sign in to your EduManage account."
    inputs={['email', 'password']} submit="Sign in" pending="Signing in…" />
}
