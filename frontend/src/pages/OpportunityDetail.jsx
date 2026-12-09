
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function OpportunityDetail() {
  const { id } = useParams()

  const [opportunity, setOpportunity] = useState(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetch(`${API_BASE_URL}/opportunities/api/${id}/`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Opportunity not found')
        }
        return response.json()
      })
      .then(data => setOpportunity(data))
      .catch(() => setError('Unable to load opportunity details.'))
      .finally(() => setLoading(false))
  }, [id])

  const handleApply = async (e) => {
    e.preventDefault()

    setApplying(true)
    setError('')
    setMessage('')

    try {
      const token = localStorage.getItem('authToken')

      if (!token) {
        throw new Error('Please log in before applying.')
      }

      const response = await fetch(
        `${API_BASE_URL}/applications/api/create/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            opportunity: Number(id),
            cover_letter: coverLetter,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.error || 'Application failed. Please try again.'
        )
      }

      setMessage('Your application was submitted successfully!')
      setCoverLetter('')
    } catch (err) {
      setError(err.message)
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return <div className="container py-5">Loading...</div>
  }

  if (!opportunity) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <Link to="/opportunities" className="btn btn-outline-primary mb-4">
        Back to Opportunities
      </Link>

      <div className="card shadow-sm p-4">
        <h1>{opportunity.title}</h1>

        <p className="text-muted">{opportunity.category}</p>

        <hr />

        <h5>Description</h5>
        <p>{opportunity.description}</p>

        <p>
          <strong>Location:</strong>{' '}
          {opportunity.location || 'Not specified'}
        </p>

        <hr />

        <h3 className="mb-3">Apply for this Opportunity</h3>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        <form onSubmit={handleApply}>
          <div className="mb-3">
            <label className="form-label">Cover Letter</label>

            <textarea
              className="form-control"
              rows="5"
              placeholder="Explain why you are interested in this opportunity..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={applying}
          >
            {applying ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default OpportunityDetail
