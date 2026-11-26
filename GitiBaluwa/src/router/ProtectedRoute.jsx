import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-enter" style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'var(--color-copper)',fontFamily:'var(--font-data)'}}>LOADING...</div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

export function RoleRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const roles = Array.isArray(role) ? role : [role]
  if (!roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}
