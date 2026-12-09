
import { useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from 'react-router-dom'

import Home from './pages/Home'
import Opportunities from './pages/Opportunities'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import OrganizationDashboard from './pages/OrganizationDashboard'
import StudentProfile from './pages/StudentProfile'
import OrganizationProfile from './pages/OrganizationProfile'
import OpportunityDetail from './pages/OpportunityDetail'
import Notifications from './pages/Notifications'
import ProtectedRoute from './components/ProtectedRoute'
import CreateOpportunity from './pages/CreateOpportunity'

import './App.css'


function Navbar({ userRole, setUserRole }) {
  const navigate = useNavigate()

  const handleLogout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userRole')
    localStorage.removeItem('username')

    setUserRole(null)
    navigate('/')
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm px-4">
      <Link className="navbar-brand fw-bold text-primary" to="/">
        CampusConnect
      </Link>

      <div className="navbar-nav ms-auto align-items-center">

        <Link className="nav-link" to="/">
          Home
        </Link>

        <Link className="nav-link" to="/opportunities">
          Opportunities
        </Link>

        {!userRole && (
          <>
            <Link className="nav-link" to="/login">
              Login
            </Link>

            <Link className="btn btn-primary ms-2" to="/register">
              Get Started
            </Link>
          </>
        )}

        {userRole === 'STUDENT' && (
          <>
            <Link className="nav-link" to="/student-dashboard">
              Student Dashboard
            </Link>

            <Link className="nav-link" to="/student-profile">
              My Profile
            </Link>

            <Link className="nav-link" to="/notifications">
              Notifications
            </Link>
          </>
        )}

        {userRole === 'ORGANIZATION' && (
          <>
            <Link className="nav-link" to="/organization-dashboard">
              Organization Dashboard
            </Link>

            <Link className="nav-link" to="/organization-profile">
              My Profile
            </Link>
          </>
        )}

        {userRole && (
          <button
            type="button"
            className="btn btn-danger ms-3"
            onClick={handleLogout}
          >
            Logout
          </button>
        )}

      </div>
    </nav>
  )
}


function App() {
  const [userRole, setUserRole] = useState(
    () => localStorage.getItem('userRole')
  )

  return (
    <BrowserRouter>

      <Navbar
        userRole={userRole}
        setUserRole={setUserRole}
      />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route
          path="/opportunities"
          element={<Opportunities />}
        />

        <Route
          path="/login"
          element={<Login onLogin={setUserRole} />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/opportunities/:id"
          element={<OpportunityDetail />}
        />

        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute allowedRole="STUDENT">
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student-profile"
          element={
            <ProtectedRoute allowedRole="STUDENT">
              <StudentProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute allowedRole="STUDENT">
              <Notifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/organization-dashboard"
          element={
            <ProtectedRoute allowedRole="ORGANIZATION">
              <OrganizationDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/organization-profile"
          element={
            <ProtectedRoute allowedRole="ORGANIZATION">
              <OrganizationProfile />
            </ProtectedRoute>
          }
        />
        <Route path="/create-opportunity" element={
  <ProtectedRoute allowedRole="ORGANIZATION">
    <CreateOpportunity />
  </ProtectedRoute>
} />

      </Routes>

      <footer className="text-center bg-dark text-white py-3 mt-5">
        <p className="mb-0">
          © 2026 CampusConnect. All rights reserved.
        </p>
      </footer>

    </BrowserRouter>
  )
}

export default App
