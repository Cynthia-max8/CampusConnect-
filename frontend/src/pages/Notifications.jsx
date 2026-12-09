
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from "../api";

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem('authToken')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/applications/api/notifications/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error('Unable to load notifications.')
        }

        const data = await response.json()
        setNotifications(data.results || data)

      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [navigate])

  const markAsRead = async (notificationId) => {
    const token = localStorage.getItem('authToken')

    try {
      const response = await fetch(
        `${API_BASE_URL}/applications/api/notifications/${notificationId}/`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('Unable to mark notification as read.')
      }

      setNotifications(previous =>
        previous.map(notification =>
          notification.id === notificationId
            ? { ...notification, is_read: true }
            : notification
        )
      )

    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container py-5">

      <h1 className="mb-2">My Notifications</h1>

      <p className="text-muted">
        Stay updated on your applications.
      </p>

      {loading && <p>Loading notifications...</p>}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!loading && !error && notifications.length === 0 && (
        <div className="alert alert-info">
          You have no notifications yet.
        </div>
      )}

      {!loading && notifications.map(notification => (
        <div
          className={`card p-3 mb-3 shadow-sm ${
            notification.is_read ? '' : 'border-primary'
          }`}
          key={notification.id}
        >

          <p className="mb-2">
            {notification.message}
          </p>

          <small className="text-muted">
            {notification.created_at
              ? new Date(notification.created_at).toLocaleString()
              : ''}
          </small>

          {!notification.is_read && (
            <button
              className="btn btn-outline-primary btn-sm mt-3 align-self-start"
              onClick={() => markAsRead(notification.id)}
            >
              Mark as Read
            </button>
          )}

          {notification.is_read && (
            <span className="badge bg-success align-self-start mt-2">
              Read
            </span>
          )}

        </div>
      ))}

    </div>
  )
}

export default Notifications
