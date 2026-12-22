import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { Spinner } from '@/components/common/Feedback'
import AuthProvider from '@/providers/AuthProvider'
import { PublicRoute, ProtectedRoute, AdminRoute } from '@/routes/Guards'
import { pages } from '@/config/navigation'

const Layout = lazy(() => import('@/layouts/AuthLayout'))
const Login = lazy(() => import('@/pages/auth/Login'))
const Register = lazy(() => import('@/pages/auth/Register'))
const Forgot = lazy(() => import('@/pages/auth/ForgotPassword'))
const Reset = lazy(() => import('@/pages/auth/ResetPassword'))
const Unauthorized = lazy(() => import('@/pages/Unauthorized'))
const Profile = lazy(() => import('@/pages/Profile'))
const Settings = lazy(() => import('@/pages/Settings'))
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'))
const Students = lazy(() => import('@/pages/students/Students'))
const Details = lazy(() => import('@/pages/students/StudentDetails'))
const Editor = lazy(() => import('@/pages/students/StudentEditor'))
const Users = lazy(() => import('@/pages/users/Users'))
const UserDetails = lazy(() => import('@/pages/users/UserDetails'))
const UserEditor = lazy(() => import('@/pages/users/UserEditor'))
const DashboardLayout = lazy(() => import('@/layouts/DashboardLayout'))
const NotFound = lazy(() => import('@/pages/NotFound'))
const Showcase = import.meta.env.DEV ? lazy(() => import('@/dev/Showcase')) : null

const screens = {
  '/profile': Profile, '/settings': Settings, '/settings/password': Settings,
  '/dashboard': Dashboard, '/students': Students, '/students/:id': Details,
  '/students/new': Editor, '/students/:id/edit': Editor,
  '/users': Users, '/users/:id': UserDetails,
  '/users/new': UserEditor, '/users/:id/edit': UserEditor,
}

const pageRoutes = admin => pages.filter(page => Boolean(page.admin) === admin).map(page => {
  const Screen = screens[page.path]
  return <Route key={page.path} path={page.path} element={<Screen page={page} />} />
})

export default function App() {
  return <Suspense fallback={<main className="session-center"><Spinner label="Loading…" /></main>}>
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      {Showcase && <Route path="/showcase" element={<Showcase />} />}
      <Route path="/403" element={<Unauthorized />} />
      <Route element={<AuthProvider><Outlet /></AuthProvider>}>
      <Route element={<PublicRoute />}>
        <Route element={<Layout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<Forgot />} />
          <Route path="/reset-password" element={<Reset />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {pageRoutes(false)}
          <Route element={<AdminRoute />}>{pageRoutes(true)}</Route>
        </Route>
      </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
}
