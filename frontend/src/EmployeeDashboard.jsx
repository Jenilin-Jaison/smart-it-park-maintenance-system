
import { useEffect, useState } from 'react'

function EmployeeDashboard() {
  const [employeeName, setEmployeeName] = useState('')
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('http://localhost:5000/api/employee/dashboard', {
      credentials: 'include'
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Unable to load dashboard')
        }
        return response.json()
      })
      .then(data => {
        setEmployeeName(data.employee_name)
        setComplaints(data.complaints)
      })
      .catch(() => {
        setError('Could not load employee dashboard')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <p className="p-8">Loading dashboard...</p>
  }

  if (error) {
    return <p className="p-8 text-red-600">{error}</p>
  }

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-700'

      case 'Medium':
        return 'bg-yellow-100 text-yellow-700'

      case 'Low':
        return 'bg-green-100 text-green-700'

      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      {/* Header */}
      <header className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-3xl font-bold text-blue-900">
            Smart IT Park
          </h1>

          <p className="text-gray-500">
            Maintenance Management System
          </p>
        </div>

        <div className="flex gap-3">

          {/* Submit Complaint */}
          <button
            onClick={() => {
              sessionStorage.setItem('showComplaintForm', 'true')
              window.location.href = 'http://localhost:5173/'
            }}
            className="bg-blue-900 text-white px-5 py-2 rounded-lg"
          >
            Submit New Complaint
          </button>

          {/* Logout */}
          <button
            onClick={async () => {
              await fetch('http://localhost:5000/logout', {
                credentials: 'include'
              })

              sessionStorage.removeItem('showEmployeeDashboard')
              sessionStorage.removeItem('showComplaintForm')

              window.location.href = 'http://localhost:5173/'
            }}
            className="bg-red-600 text-white px-5 py-2 rounded-lg"
          >
            Logout
          </button>

        </div>
      </header>

      {/* Dashboard Heading */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-2">
        Employee Dashboard
      </h2>

      <p className="text-gray-600 mb-6">
        Welcome, {employeeName}!
      </p>

      {/* Total Complaints */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <h3 className="text-lg font-semibold text-gray-800">
          Total Complaints
        </h3>

        <p className="text-3xl font-bold text-blue-900 mt-2">
          {complaints.length}
        </p>

      </div>

      {/* Complaints Table */}
      <div className="bg-white rounded-xl shadow p-6">

        <h3 className="text-xl font-semibold mb-5">
          My Complaints
        </h3>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-blue-900 text-white">
              <tr>
                <th className="p-3">Complaint ID</th>
                <th className="p-3">Category</th>
                <th className="p-3">Description</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Technician</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>

              {complaints.map(complaint => (
                <tr
                  key={complaint.complaint_id}
                  className="border-b"
                >
                  <td className="p-3">
                    {complaint.complaint_id}
                  </td>

                  <td className="p-3">
                    {complaint.category}
                  </td>

                  <td className="p-3">
                    {complaint.description}
                  </td>

                  <td className="p-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getPriorityStyle(complaint.priority)}`}>
                      {complaint.priority || 'Needs Review'}
                    </span>
                  </td>

                  <td className="p-3">
                    {complaint.technician_id || 'Not Assigned'}
                  </td>

                  <td className="p-3">
                    {complaint.status}
                  </td>
                </tr>
              ))}

              {complaints.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-4 text-center">
                    No complaints found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

    </div>
  )
}

export default EmployeeDashboard
