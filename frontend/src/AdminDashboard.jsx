import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import { useEffect, useState } from 'react'

function AdminDashboard() {
  const [complaints, setComplaints] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [selectedTechnicians, setSelectedTechnicians] = useState({})
  const [filter, setFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(null)

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setMessage('')

      const [complaintResponse, technicianResponse] =
        await Promise.all([
          fetch('http://localhost:5000/api/complaints', {
            credentials: 'include'
          }),
          fetch('http://localhost:5000/api/technicians', {
            credentials: 'include'
          })
        ])

      const complaintData = await complaintResponse.json()
      const technicianData = await technicianResponse.json()

      if (!complaintResponse.ok) {
        throw new Error(complaintData.error || 'Could not load complaints')
      }

      if (!technicianResponse.ok) {
        throw new Error(technicianData.error || 'Could not load technicians')
      }

      setComplaints(complaintData.complaints || [])
      setTechnicians(technicianData.technicians || [])

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const handleTechnicianChange = (complaintId, technicianId) => {
    setSelectedTechnicians(previous => ({
      ...previous,
      [complaintId]: technicianId
    }))
  }

  const handleAssign = async (complaintId) => {
    const technicianId = selectedTechnicians[complaintId]

    if (!technicianId) {
      setMessage('Please select a technician first.')
      return
    }

    try {
      setAssigning(complaintId)
      setMessage('')

      const response = await fetch(
        'http://localhost:5000/api/assign_technician',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            complaint_id: complaintId,
            technician_id: technicianId
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Technician assignment failed')
      }

      setMessage('Technician assigned successfully!')

      await fetchDashboardData()

    } catch (error) {
      setMessage(error.message)
    } finally {
      setAssigning(null)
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

  const filteredComplaints = complaints.filter(complaint => {
    if (filter === 'All') return true
    return complaint.priority === filter
  })
// Priority chart data
const priorityData = [
  {
    name: 'High',
    value: complaints.filter(c => c.priority === 'High').length
  },
  {
    name: 'Medium',
    value: complaints.filter(c => c.priority === 'Medium').length
  },
  {
    name: 'Low',
    value: complaints.filter(c => c.priority === 'Low').length
  },
  {
    name: 'Needs Review',
    value: complaints.filter(c => !['High', 'Medium', 'Low'].includes(c.priority)).length
  }
]

// Status chart data
const statusData = ['Reported', 'Assigned', 'In Progress', 'Resolved'].map(status => ({
  name: status,
  complaints: complaints.filter(c => c.status === status).length
}))
// Monthly complaint chart data
// Monthly complaint chart data
const monthlyCounts = complaints.reduce((acc, complaint) => {
  if (!complaint.created_at) return acc

  const date = new Date(complaint.created_at)

  if (isNaN(date.getTime())) return acc

  const key = `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, '0')}`

  if (!acc[key]) {
    acc[key] = {
      month: date.toLocaleString('en-US', {
        month: 'short',
        year: 'numeric'
      }),
      complaints: 0
    }
  }

  acc[key].complaints++

  return acc
}, {})

const monthlyData = Object.entries(monthlyCounts)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([key, value]) => value)



// Chart colors
const COLORS = ['#ef4444', '#facc15', '#22c55e', '#94a3b8']
  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">

      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">

          <div>
            <h1 className="text-3xl font-bold text-blue-900">
              Smart IT Park
            </h1>

            <p className="text-gray-600 mt-1">
              Admin Complaint Dashboard
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>

        </div>
{/* Analytics Dashboard */}
<div className="mb-8">
  <h2 className="text-2xl font-bold text-blue-900 mb-5">
    Complaint Analytics
  </h2>

  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

    {/* Priority Pie Chart */}
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Complaints by Priority
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={priorityData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {priorityData.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={COLORS[index]}
              />
            ))}
          </Pie>

          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>

    {/* Status Bar Chart */}
    <div className="bg-white p-5 rounded-xl shadow">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Complaints by Status
      </h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={statusData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />

          <Bar
            dataKey="complaints"
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
    {/* Monthly Complaints Chart */}
    <div className="bg-white p-5 rounded-xl shadow mt-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Monthly Complaint Trends
      </h3>

      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={monthlyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />

          <Bar
            dataKey="complaints"
            name="Total Complaints"
            fill="#0f766e"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Total Complaints</p>
            <h2 className="text-3xl font-bold text-blue-900">
              {complaints.length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">High Priority</p>
            <h2 className="text-3xl font-bold text-red-600">
              {complaints.filter(c => c.priority === 'High').length}
            </h2>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <p className="text-gray-500">Available Technicians</p>
            <h2 className="text-3xl font-bold text-green-600">
              {technicians.length}
            </h2>
          </div>

        </div>

        <div className="bg-white rounded-xl shadow p-5 mb-6">

          <div className="flex flex-col md:flex-row justify-between gap-4">

            <h2 className="text-xl font-bold text-gray-800">
              Employee Complaints
            </h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-lg p-2"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
              <option value="Needs Review">Needs Review</option>
            </select>

          </div>

        </div>

        {message && (
          <div className="bg-blue-50 text-blue-800 p-3 rounded-lg mb-4">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-600 py-10">
            Loading dashboard...
          </p>
        ) : filteredComplaints.length === 0 ? (
          <div className="bg-white p-8 rounded-xl shadow text-center text-gray-500">
            No complaints found.
          </div>
        ) : (

          <div className="bg-white rounded-xl shadow overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-blue-900 text-white">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Block</th>
                  <th className="p-3">Floor</th>
                  <th className="p-3">Room</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">AI Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Technician</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredComplaints.map(complaint => (

                  <tr
                    key={complaint.complaint_id}
                    className="border-b hover:bg-slate-50"
                  >

                    <td className="p-3">
                      {complaint.complaint_id}
                    </td>

                    <td className="p-3">
                      {complaint.employee_id}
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

                    <td className="p-3 min-w-40">
                      {complaint.technician_id || 'Not assigned'}
                    </td>

                    <td className="p-3 min-w-48">

                      <select
                        value={selectedTechnicians[complaint.complaint_id] || ''}
                        onChange={(e) =>
                          handleTechnicianChange(
                            complaint.complaint_id,
                            e.target.value
                          )
                        }
                        className="border rounded-lg p-2 w-full mb-2"
                      >

                        <option value="">
                          Select Technician
                        </option>

                        {technicians.map(technician => (
                          <option
                            key={technician.user_id}
                            value={technician.user_id}
                          >
                            {technician.name} ({technician.user_id})
                          </option>
                        ))}

                      </select>

                      <button
                        onClick={() => handleAssign(complaint.complaint_id)}
                        disabled={assigning === complaint.complaint_id}
                        className="bg-blue-700 text-white px-3 py-2 rounded-lg hover:bg-blue-800 disabled:opacity-50 w-full"
                      >
                        {assigning === complaint.complaint_id
                          ? 'Assigning...'
                          : 'Assign'}
                      </button>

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

export default AdminDashboard
