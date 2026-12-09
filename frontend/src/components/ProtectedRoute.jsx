
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem('authToken')
  const userRole = localStorage.getItem('userRole')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && userRole !== allowedRole) {
    if (userRole === 'STUDENT') {
      return <Navigate to="/student-dashboard" replace />
    }

    if (userRole === 'ORGANIZATION') {
      return <Navigate to="/organization-dashboard" replace />
    }

    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute
