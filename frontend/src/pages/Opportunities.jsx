
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { API_BASE_URL } from "../api";


function Opportunities() {
  const [opportunities, setOpportunities] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchOpportunities = async () => {
      setLoading(true)
      setError('')

      try {
        const params = new URLSearchParams()

        if (search.trim()) params.append('search', search.trim())
        if (category) params.append('category', category)

        const response = await fetch(
          `${API_BASE_URL}/opportunities/api/list/?${params.toString()}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        )

        if (!response.ok) {
          throw new Error('Failed to load opportunities')
        }

        const data = await response.json()
        setOpportunities(data.results || data)
      } catch (err) {
        setError('Unable to load opportunities. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchOpportunities()
  }, [search, category])

  return (
    <div className="container py-5">
      <h1 className="mb-3">Explore Opportunities</h1>

      <p className="text-muted">
        Find internships, scholarships and attachments.
      </p>

      {/* Search and category filters */}
      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <input
            type="text"
            className="form-control"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-4">
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="SCHOLARSHIP">Scholarship</option>
            <option value="ATTACHMENT">Attachment</option>
          </select>
        </div>
      </div>

      {/* Loading */}
      {loading && <p>Loading opportunities...</p>}

      {/* Error */}
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Empty results */}
      {!loading && !error && opportunities.length === 0 && (
        <div className="alert alert-info">
          No matching opportunities found.
        </div>
      )}

      {/* Opportunity cards */}
      <div className="row g-4">
        {!loading && !error && opportunities.map(opportunity => (
          <div className="col-md-6 col-lg-4" key={opportunity.id}>
            <Link
              to={`/opportunities/${opportunity.id}`}
              className="text-decoration-none text-dark"
            >
              <div className="card h-100 shadow-sm p-3">
                <h4>{opportunity.title}</h4>

                <p>{opportunity.description}</p>

                <p>
                  <strong>Category:</strong> {opportunity.category}
                </p>

                <p>
                  <strong>Location:</strong>{' '}
                  {opportunity.location || 'Not specified'}
                </p>

                <span className="text-primary fw-bold">
                  View Details →
                </span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Opportunities
