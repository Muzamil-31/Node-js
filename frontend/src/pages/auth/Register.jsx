import AuthForm from '@/components/auth/AuthForm'

export default function Register() {
  return <AuthForm mode="register" title="Create your account" description="Get started with EduManage."
    inputs={['name', 'email', 'password', 'confirmPassword']} submit="Create account" pending="Creating account…" />
}
