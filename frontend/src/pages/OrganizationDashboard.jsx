
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function OrganizationDashboard() {
  const [opportunities, setOpportunities] = useState([])
  const [applications, setApplications] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(null)

  const navigate = useNavigate()

  // Fetch dashboard data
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
        const [
          opportunitiesResponse,
          applicationsResponse,
          profileResponse,
        ] = await Promise.all([
          fetch(
            `${API_BASE_URL}/opportunities/api/my-opportunities/`,
            { headers }
          ),
          fetch(`${API_BASE_URL}/applications/api/`, { headers }),
          fetch(`${API_BASE_URL}/accounts/api/organization-profile/`, {
            headers,
          }),
        ])

        if (
          opportunitiesResponse.status === 401 ||
          applicationsResponse.status === 401 ||
          profileResponse.status === 401
        ) {
          localStorage.removeItem('authToken')
          localStorage.removeItem('userRole')
          navigate('/login')
          return
        }

        if (!opportunitiesResponse.ok) {
          throw new Error('Unable to load your opportunities.')
        }

        if (!applicationsResponse.ok) {
          throw new Error('Unable to load applications.')
        }

        if (!profileResponse.ok) {
          throw new Error('Unable to load your organization profile.')
        }

        const opportunitiesData = await opportunitiesResponse.json()
        const applicationsData = await applicationsResponse.json()
        const profileData = await profileResponse.json()

        setOpportunities(opportunitiesData.results || opportunitiesData)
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

  // Accept or reject an application
  const updateApplicationStatus = async (applicationId, status) => {
    const token = localStorage.getItem('authToken')

    setUpdating(applicationId)
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/applications/api/${applicationId}/update-status/`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to update application.')
      }

      setApplications(previous =>
        previous.map(app =>
          app.id === applicationId ? data : app
        )
      )

    } catch (err) {
      setError(err.message)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="container py-5">

      <h1 className="mb-2">Organization Dashboard</h1>

      <p className="text-muted">
        Manage your opportunities and review student applications.
      </p>

      {/* Organization Profile Summary */}
      {profile && (
        <div className="card shadow-sm p-4 mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h4 className="mb-0">Organization Profile</h4>

            <Link
              to="/organization-profile"
              className="btn btn-outline-primary"
            >
              Edit Profile
            </Link>
          </div>

          <h5>
            {profile.organization_name || 'Organization name not provided'}
          </h5>

          <p className="mb-2">
            <strong>Description:</strong>{' '}
            {profile.description || 'Not provided'}
          </p>

          <p className="mb-2">
            <strong>Location:</strong>{' '}
            {profile.location || 'Not provided'}
          </p>

          <p className="mb-0">
            <strong>Website:</strong>{' '}
            {profile.website ? (
              <a href={profile.website} target="_blank" rel="noreferrer">
                {profile.website}
              </a>
            ) : (
              'Not provided'
            )}
          </p>
        </div>
      )}

      {/* Summary cards */}
      <div className="row g-3 my-4">

        <div className="col-md-6">
          <div className="card shadow-sm p-3">
            <h5>My Opportunities</h5>
            <h2 className="text-primary">
              {opportunities.length}
            </h2>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card shadow-sm p-3">
            <h5>Total Applications</h5>
            <h2 className="text-success">
              {applications.length}
            </h2>
          </div>
        </div>

      </div>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Opportunities */}
         <div className="d-flex justify-content-between align-items-center mb-3">
  <h3>My Opportunities</h3>

  <div className="d-flex gap-2">
    <Link
      to="/opportunities"
      className="btn btn-outline-primary"
    >
      Explore Opportunities
    </Link>

    <Link
      to="/create-opportunity"
      className="btn btn-primary"
    >
      + Post Opportunity
    </Link>
  </div>
</div>

          {opportunities.length === 0 && (
            <div className="alert alert-info">
              You haven't posted any opportunities yet.
            </div>
          )}

          <div className="row g-4">

            {opportunities.map(opportunity => (
              <div className="col-md-6 col-lg-4" key={opportunity.id}>
                <div className="card shadow-sm p-3 h-100">

                  <h5>{opportunity.title}</h5>

                  <p>{opportunity.description}</p>

                  <p>
                    <strong>Category:</strong> {opportunity.category}
                  </p>

                  <p>
                    <strong>Location:</strong>{' '}
                    {opportunity.location || 'Not specified'}
                  </p>

                </div>
              </div>
            ))}

          </div>

          {/* Student Applications */}
          <div className="mt-5">

            <h3 className="mb-3">Student Applications</h3>

            {applications.length === 0 && (
              <div className="alert alert-info">
                No students have applied yet.
              </div>
            )}

            {applications.map(app => (
              <div className="card shadow-sm p-3 mb-3" key={app.id}>

                <h5>
                  {app.opportunity_title ||
                    `Opportunity #${app.opportunity}`}
                </h5>
                  <div className="bg-light rounded p-3 mb-3">
  <h6 className="mb-3">Applicant Information</h6>

  <p>
    <strong>Username:</strong>{' '}
    {app.student_username || 'Not available'}
  </p>

  <p>
    <strong>Course:</strong>{' '}
    {app.student_profile?.course || 'Not provided'}
  </p>

  <p>
    <strong>Institution:</strong>{' '}
    {app.student_profile?.institution || 'Not provided'}
  </p>

  <p>
    <strong>Year of Study:</strong>{' '}
    {app.student_profile?.year_of_study || 'Not provided'}
  </p>

  <p>
    <strong>Phone:</strong>{' '}
    {app.student_profile?.phone_number || 'Not provided'}
  </p>

  <p>
    <strong>Skills:</strong>{' '}
    {app.student_profile?.skills || 'Not provided'}
  </p>

  <p className="mb-0">
    <strong>Bio:</strong>{' '}
    {app.student_profile?.bio || 'Not provided'}
  </p>
</div>
                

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
                  <strong>Applied:</strong>{' '}
                  {new Date(app.applied_at).toLocaleDateString()}
                </p>

                <p>
                  <strong>Cover Letter:</strong>
                </p>

                <p>{app.cover_letter}</p>

                {/* Review buttons */}
                {app.status === 'PENDING' && (
                  <div className="d-flex gap-2 mt-2">

                    <button
                      className="btn btn-success"
                      disabled={updating === app.id}
                      onClick={() =>
                        updateApplicationStatus(app.id, 'ACCEPTED')
                      }
                    >
                      {updating === app.id ? 'Updating...' : 'Accept'}
                    </button>

                    <button
                      className="btn btn-danger"
                      disabled={updating === app.id}
                      onClick={() =>
                        updateApplicationStatus(app.id, 'REJECTED')
                      }
                    >
                      {updating === app.id ? 'Updating...' : 'Reject'}
                    </button>

                  </div>
                )}

              </div>
            ))}

          </div>
        </>
      )}

    </div>
  )
}

export default OrganizationDashboard
