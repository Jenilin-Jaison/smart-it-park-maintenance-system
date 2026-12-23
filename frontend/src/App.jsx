
import { useState } from 'react'
import EmployeeDashboard from './EmployeeDashboard'
import ComplaintForm from './ComplaintForm'
import AdminDashboard from './AdminDashboard'
import TechnicianDashboard from './TechnicianDashboard'

function App() {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const showComplaintForm =
    sessionStorage.getItem('showComplaintForm') === 'true'

  const showEmployeeDashboard =
    sessionStorage.getItem('showEmployeeDashboard') === 'true'

  const showAdminDashboard =
    sessionStorage.getItem('showAdminDashboard') === 'true'

  const showTechnicianDashboard =
    sessionStorage.getItem('showTechnicianDashboard') === 'true'

  const handleLogin = async (e) => {
    e.preventDefault()

    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            user_id: userId,
            password: password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.error || 'Login failed')
        return
      }

      if (data.role === 'Employee') {
        sessionStorage.removeItem('showComplaintForm')
        sessionStorage.removeItem('showAdminDashboard')
        sessionStorage.removeItem('showTechnicianDashboard')
        sessionStorage.setItem('showEmployeeDashboard', 'true')

        window.location.href = '/'
      }

      else if (data.role === 'Admin') {
        sessionStorage.removeItem('showComplaintForm')
        sessionStorage.removeItem('showEmployeeDashboard')
        sessionStorage.removeItem('showTechnicianDashboard')
        sessionStorage.setItem('showAdminDashboard', 'true')

        window.location.href = '/'
      }

      else if (data.role === 'Technician') {
        sessionStorage.removeItem('showComplaintForm')
        sessionStorage.removeItem('showEmployeeDashboard')
        sessionStorage.removeItem('showAdminDashboard')
        sessionStorage.setItem('showTechnicianDashboard', 'true')

        window.location.href = '/'
      }

      else {
        setMessage('Invalid user role')
      }

    } catch (error) {
      setMessage('Cannot connect to Flask server')
    } finally {
      setLoading(false)
    }
  }

  // Complaint Form
  if (showComplaintForm) {
    return <ComplaintForm />
  }

  // Admin Dashboard
  if (showAdminDashboard) {
    return <AdminDashboard />
  }

  // Technician Dashboard
  if (showTechnicianDashboard) {
    return <TechnicianDashboard />
  }

  // Employee Dashboard
  if (showEmployeeDashboard) {
    return <EmployeeDashboard />
  }

  // Login Page
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-blue-900">
            Smart IT Park
          </h1>

          <p className="text-gray-500 mt-2">
            Maintenance Management System
          </p>
        </div>

        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Login
        </h2>

        <p className="text-gray-500 mb-6">
          Welcome back! Please log in to continue.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="block text-gray-700 mb-2">
              User ID
            </label>

            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter your User ID"
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-900 text-white py-3 rounded-lg font-semibold hover:bg-blue-800 transition disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          {message && (
            <p className="text-center text-sm text-red-600">
              {message}
            </p>
          )}

        </form>

        <p className="text-center text-gray-400 text-sm mt-8">
          Smart IT Park Maintenance System © 2026
        </p>

      </div>
    </div>
  )
}

export default App
