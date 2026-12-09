
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function StudentDashboard() {
  const [applications, setApplications] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('authToken')

      if (!token) {
        navigate('/login')
        return
      }

      const headers = {
        Authorization: `Token ${token}`,
      }

      try {
        const [applicationsResponse, profileResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/applications/api/`, { headers }),
          fetch(`${API_BASE_URL}/accounts/api/student-profile/`, {
            headers,
          }),
        ])

        if (
          applicationsResponse.status === 401 ||
          profileResponse.status === 401
        ) {
          localStorage.removeItem('authToken')
          localStorage.removeItem('userRole')
          navigate('/login')
          return
        }

        if (!applicationsResponse.ok) {
          throw new Error('Failed to load applications.')
        }

        if (!profileResponse.ok) {
          throw new Error('Failed to load your profile.')
        }

        const applicationsData = await applicationsResponse.json()
        const profileData = await profileResponse.json()

        setApplications(applicationsData.results || applicationsData)
        setProfile(profileData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [navigate])

  return (
    <div className="container py-5">
      <h1 className="mb-2">Student Dashboard</h1>

      <p className="text-muted">
        Track your submitted applications and their progress.
      </p>

      {/* Student Profile Summary */}
      {profile && (
        <div className="card shadow-sm p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">My Profile</h4>
            <Link to="/student-profile" className="btn btn-outline-primary">
              Edit Profile
            </Link>
          </div>

          <h5>{localStorage.getItem('username')}</h5>

          <p className="mb-1">
            <strong>Course:</strong> {profile.course || 'Not provided'}
          </p>

          <p className="mb-1">
            <strong>Institution:</strong> {profile.institution || 'Not provided'}
          </p>

          <p className="mb-1">
            <strong>Year of Study:</strong> {profile.year_of_study || 'Not provided'}
          </p>

          <p className="mb-1">
            <strong>Phone:</strong> {profile.phone_number || 'Not provided'}
          </p>

          <p className="mb-0">
            <strong>Skills:</strong> {profile.skills || 'Not provided'}
          </p>
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <h5>Total Applications</h5>
            <h2 className="text-primary">{applications.length}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <h5>Pending Applications</h5>
            <h2 className="text-warning">
              {applications.filter(app => app.status === 'PENDING').length}
            </h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm p-3">
            <h5>Reviewed Applications</h5>
            <h2 className="text-success">
              {applications.filter(app => app.status !== 'PENDING').length}
            </h2>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>My Applications</h3>

        <Link to="/opportunities" className="btn btn-primary">
          Find Opportunities
        </Link>
      </div>

      {loading && <p>Loading dashboard...</p>}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && applications.length === 0 && (
        <div className="alert alert-info">
          You haven't submitted any applications yet.
        </div>
      )}

      {!loading && applications.map(app => (
        <div className="card shadow-sm p-3 mb-3" key={app.id}>
          <h5>{app.opportunity_title}</h5>

          <p>
            <strong>Status:</strong>{' '}
            <span className={`badge ${
              app.status === 'PENDING'
                ? 'bg-warning text-dark'
                : app.status === 'ACCEPTED'
                  ? 'bg-success'
                  : app.status === 'REJECTED'
                    ? 'bg-danger'
                    : 'bg-secondary'
            }`}>
              {app.status}
            </span>
          </p>

          <p>
            <strong>Applied on:</strong>{' '}
            {new Date(app.applied_at).toLocaleDateString()}
          </p>
        </div>
      ))}
    </div>
  )
}

export default StudentDashboard
