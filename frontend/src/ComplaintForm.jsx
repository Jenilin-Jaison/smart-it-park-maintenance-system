
import { useState } from 'react'

function ComplaintForm() {
  const [blockName, setBlockName] = useState('')
  const [floorNumber, setFloorNumber] = useState('')
  const [roomNumber, setRoomNumber] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [submissionToken] = useState(() => crypto.randomUUID())

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5000/api/submit_complaint',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',

          body: JSON.stringify({
            block_name: blockName,
            floor_number: floorNumber,
            room_number: roomNumber,
            category: category,
            description: description,
            submission_token: submissionToken
          })
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage(
          `Complaint submitted successfully! Complaint ID: ${data.complaint_id}. AI Priority: ${data.priority}`
        )

        setSubmitted(true)
      } else {
        setMessage(data.error || 'Complaint submission failed')
      }

    } catch (error) {
      setMessage('Cannot connect to Flask server')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('http://localhost:5000/logout', {
      credentials: 'include'
    })

    sessionStorage.removeItem('showEmployeeDashboard')
    sessionStorage.removeItem('showComplaintForm')

    window.location.href = 'http://localhost:5173/'
  }

  const goToDashboard = () => {
    sessionStorage.removeItem('showComplaintForm')
    window.location.href = 'http://localhost:5173/'
  }

  return (
    <div className="min-h-screen bg-slate-100 p-8">

      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow p-8">

        <div className="flex justify-between items-center mb-6">

          <h1 className="text-2xl font-bold text-blue-900">
            Submit New Complaint
          </h1>

          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block mb-2 font-medium">
              Block Name
            </label>

            <select
              value={blockName}
              onChange={(e) => setBlockName(e.target.value)}
              required
              disabled={submitted}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select Block</option>
              <option>Block A</option>
              <option>Block B</option>
              <option>Block C</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Floor Number
            </label>

            <input
              type="number"
              value={floorNumber}
              onChange={(e) => setFloorNumber(e.target.value)}
              placeholder="Enter floor number"
              required
              disabled={submitted}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Room Number
            </label>

            <input
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="Example: A205"
              required
              disabled={submitted}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              disabled={submitted}
              className="w-full border rounded-lg p-3"
            >
              <option value="">Select Category</option>
              <option>Electrical</option>
              <option>Plumbing</option>
              <option>Air Conditioning</option>
              <option>Furniture</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Complaint Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your maintenance problem..."
              rows="4"
              required
              disabled={submitted}
              className="w-full border rounded-lg p-3"
            />
          </div>

          {!submitted && (
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 text-white p-3 rounded-lg disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          )}

          {message && (
            <p className="text-green-700 font-medium">
              {message}
            </p>
          )}

          {submitted && (
            <button
              type="button"
              onClick={goToDashboard}
              className="w-full bg-green-700 text-white p-3 rounded-lg"
            >
              Back to Employee Dashboard
            </button>
          )}

        </form>

      </div>

    </div>
  )
}

export default ComplaintForm
