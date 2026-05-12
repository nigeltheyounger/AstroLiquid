import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Spinner } from './ui/Spinner'

export function ProtectedRoute({ role }) {
  const { session, role: currentRole, loading } = useAuth()

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-ink-50"><Spinner /></main>
  }
  if (!session) return <Navigate to="/auth" replace />
  if (role && currentRole && currentRole !== role) return <Navigate to={currentRole === 'vendor' ? '/vendor' : '/student'} replace />
  if (role && !currentRole) return <Navigate to={`/onboard/${role}`} replace />
  if (!role && currentRole) return <Navigate to={currentRole === 'vendor' ? '/vendor' : '/student'} replace />
  return <Outlet />
}
