
import { useEffect, useState } from 'react'

function TechnicianDashboard() {
  const [technicianName, setTechnicianName] = useState('')
  const [complaints, setComplaints] = useState([])
  const [selectedStatus, setSelectedStatus] = useState({})
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [updating, setUpdating] = useState(null)

  const fetchDashboard = async () => {
    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:5000/api/technician/dashboard',
        {
          credentials: 'include'
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load dashboard')
      }

      setTechnicianName(data.technician_name)
      setComplaints(data.complaints || [])

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const handleStatusChange = (complaintId, status) => {
    setSelectedStatus(previous => ({
      ...previous,
      [complaintId]: status
    }))
  }

  const updateStatus = async (complaintId) => {
    const status = selectedStatus[complaintId]

    if (!status) {
      setMessage('Please select a status first.')
      return
    }

    try {
      setUpdating(complaintId)
      setMessage('')

      const response = await fetch(
        'http://localhost:5000/api/technician/update_status',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            complaint_id: complaintId,
            status: status
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Status update failed')
      }

      setMessage('Complaint status updated successfully!')

      setSelectedStatus(previous => ({
        ...previous,
        [complaintId]: ''
      }))

      await fetchDashboard()

    } catch (error) {
      setMessage(error.message)
    } finally {
      setUpdating(null)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5000/logout', {
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout error:', error)
    }

    sessionStorage.removeItem('showTechnicianDashboard')
    sessionStorage.removeItem('showAdminDashboard')
    sessionStorage.removeItem('showEmployeeDashboard')
    sessionStorage.removeItem('showComplaintForm')

    window.location.href = '/'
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
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">

      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">

          <div>
            <h1 className="text-3xl font-bold text-blue-900">
              Smart IT Park
            </h1>

            <h2 className="text-xl text-gray-700 mt-2">
              Technician Dashboard
            </h2>

            <p className="text-gray-500 mt-1">
              Welcome, {technicianName}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Assigned Complaints</p>

            <h2 className="text-3xl font-bold text-blue-900">
              {complaints.length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Pending Work</p>

            <h2 className="text-3xl font-bold text-orange-600">
              {complaints.filter(c => c.status !== 'Resolved').length}
            </h2>
          </div>

        </div>

        {message && (
          <div className="bg-blue-50 text-blue-800 p-3 rounded-lg mb-4">
            {message}
          </div>
        )}

        {loading ? (

          <p className="text-center py-10 text-gray-600">
            Loading complaints...
          </p>

        ) : complaints.length === 0 ? (

          <div className="bg-white p-8 rounded-xl shadow text-center text-gray-500">
            No complaints assigned to you yet.
          </div>

        ) : (

          <div className="bg-white rounded-xl shadow overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-blue-900 text-white">

                <tr>
                  <th className="p-3">Complaint ID</th>
                  <th className="p-3">Block</th>
                  <th className="p-3">Floor</th>
                  <th className="p-3">Room</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Update Status</th>
                </tr>

              </thead>

              <tbody>

                {complaints.map(complaint => (

                  <tr
                    key={complaint.complaint_id}
                    className="border-b hover:bg-slate-50"
                  >

                    <td className="p-3">
                      {complaint.complaint_id}
                    </td>

                    <td className="p-3">
                      {complaint.block_name}
                    </td>

                    <td className="p-3">
                      {complaint.floor_number}
                    </td>

                    <td className="p-3">
                      {complaint.room_number}
                    </td>

                    <td className="p-3">
                      {complaint.category}
                    </td>

                    <td className="p-3 min-w-48">
                      {complaint.description}
                    </td>

                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full font-semibold ${getPriorityStyle(complaint.priority)}`}>
                        {complaint.priority || 'Needs Review'}
                      </span>
                    </td>

                    <td className="p-3">
                      {complaint.status}
                    </td>

                    <td className="p-3 min-w-44">

                      {complaint.status === 'Resolved' ? (

                        <span className="text-green-700 font-semibold">
                          Completed
                        </span>

                      ) : (

                        <>
                          <select
                            value={selectedStatus[complaint.complaint_id] || ''}
                            onChange={(e) =>
                              handleStatusChange(
                                complaint.complaint_id,
                                e.target.value
                              )
                            }
                            className="border rounded-lg p-2 w-full mb-2"
                          >

                            <option value="">
                              Select Status
                            </option>

                            <option value="In Progress">
                              In Progress
                            </option>

                            <option value="Resolved">
                              Resolved
                            </option>

                          </select>

                          <button
                            onClick={() => updateStatus(complaint.complaint_id)}
                            disabled={updating === complaint.complaint_id}
                            className="bg-blue-700 text-white px-3 py-2 rounded-lg hover:bg-blue-800 disabled:opacity-50 w-full"
                          >
                            {updating === complaint.complaint_id
                              ? 'Updating...'
                              : 'Update'}
                          </button>
                        </>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  )
}

export default TechnicianDashboard
