
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function CreateOpportunity() {
  const [formData, setFormData] = useState({
    title: '',
    category: 'INTERNSHIP',
    description: '',
    location: '',
    deadline: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const token = localStorage.getItem('authToken')

    try {
      const response = await fetch(
        `${API_BASE_URL}/opportunities/api/create/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(formData),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const details = Array.isArray(value)
              ? value.join(' ')
              : String(value)

            return `${field}: ${details}`
          })
          .join(' | ')

        throw new Error(messages || 'Unable to create opportunity.')
      }

      alert('Opportunity published successfully!')
      navigate('/organization-dashboard')

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow-sm p-4">
            <h2 className="mb-2">Post an Opportunity</h2>

            <p className="text-muted">
              Share an internship, attachment, scholarship or job with students.
            </p>

            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Opportunity Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Category</label>
                <select
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="INTERNSHIP">Internship</option>
                  <option value="ATTACHMENT">Attachment</option>
                  <option value="SCHOLARSHIP">Scholarship</option>
                  <option value="VOLUNTEERING">Volunteering</option>
                  <option value="JOB">Entry-Level Job</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="5"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  name="location"
                  className="form-control"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Nairobi or Remote"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Application Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  className="form-control"
                  value={formData.deadline}
                  onChange={handleChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? 'Publishing...' : 'Publish Opportunity'}
              </button>

              <Link
                to="/organization-dashboard"
                className="btn btn-outline-secondary w-100 mt-2"
              >
                Cancel
              </Link>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreateOpportunity
