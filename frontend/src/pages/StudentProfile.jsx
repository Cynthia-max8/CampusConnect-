
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function StudentProfile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState({
    course: '',
    institution: '',
    year_of_study: 1,
    phone_number: '',
    bio: '',
    skills: '',
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('authToken')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/accounts/api/student-profile/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Unable to load profile.')
        }

        setProfile(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [navigate])

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const token = localStorage.getItem('authToken')
    setSaving(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/accounts/api/student-profile/`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            ...profile,
            year_of_study: Number(profile.year_of_study),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          Object.values(data).flat().join(' ')
          || 'Unable to save profile.'
        )
      }

      setProfile(data)
      setMessage('Your profile has been updated successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="container py-5">Loading profile...</div>
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card shadow-sm p-4">
            <h2 className="mb-2">Student Profile</h2>
            <p className="text-muted">
              Keep your academic and personal information updated.
            </p>

            {message && (
              <div className="alert alert-success">{message}</div>
            )}

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Course</label>
                <input
                  type="text"
                  name="course"
                  className="form-control"
                  value={profile.course}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Institution</label>
                <input
                  type="text"
                  name="institution"
                  className="form-control"
                  value={profile.institution}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Year of Study</label>
                <input
                  type="number"
                  name="year_of_study"
                  className="form-control"
                  min="1"
                  value={profile.year_of_study}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  name="phone_number"
                  className="form-control"
                  value={profile.phone_number}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Bio</label>
                <textarea
                  name="bio"
                  className="form-control"
                  rows="3"
                  value={profile.bio}
                  onChange={handleChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Skills</label>
                <textarea
                  name="skills"
                  className="form-control"
                  rows="3"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="e.g. Python, HTML, CSS, JavaScript"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary ms-2"
                onClick={() => navigate('/student-dashboard')}
              >
                Back to Dashboard
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentProfile
