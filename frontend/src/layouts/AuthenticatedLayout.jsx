import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AppShell from './AppShell'

export default function AuthenticatedLayout() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <AppShell />
}
