
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api-token-auth/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error('Invalid username or password.')
      }

      localStorage.setItem('authToken', data.token)

      const userResponse = await fetch(
        `${API_BASE_URL}/accounts/api/me/`,
        {
          headers: {
            Authorization: `Token ${data.token}`,
          },
        }
      )

      if (!userResponse.ok) {
        throw new Error('Could not retrieve your account details.')
      }

      const userData = await userResponse.json()

      localStorage.setItem('userRole', userData.role)
      if (onLogin) {
      onLogin(userData.role)
      }
      localStorage.setItem('username', userData.username)

      if (userData.role === 'STUDENT') {
        navigate('/student-dashboard')
      } else if (userData.role === 'ORGANIZATION') {
        navigate('/organization-dashboard')
      } else {
        throw new Error('Unrecognized account role.')
      }

    } catch (err) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('userRole')
      localStorage.removeItem('username')
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm p-4">
            <h2 className="text-center mb-4">Welcome Back</h2>

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="text-center mt-3 mb-0">
              Don't have an account? <Link to="/register">Register</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
