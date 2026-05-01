import { useEffect, useState } from 'react'
import api from '../api/axios'

export default function ComplaintsPage() {
  const [rows, setRows] = useState([])
  const [description, setDescription] = useState('')
  const [bookingId, setBookingId] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const { data } = await api.get('/api/complaints/my-complaints')
    setRows(data || [])
  }

  useEffect(() => {
    load().catch(() => setMsg('Could not load complaints.'))
  }, [])

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    try {
      await api.post('/api/complaints', {
        description,
        bookingId: bookingId ? Number(bookingId) : null,
      })
      setMsg('Complaint submitted.')
      setDescription('')
      setBookingId('')
      await load()
    } catch {
      setMsg('Could not submit complaint.')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Complaints</h1>
        <p className="text-sm text-slate-600">Report issues and track status.</p>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">New complaint</h2>
        {msg && <p className="mt-3 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white">{msg}</p>}
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-sm font-medium text-slate-700">Booking ID (optional)</label>
            <input
              type="number"
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Submit
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">My complaints</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">ID</th>
                <th className="px-3 py-2">Booking</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-2">{c.id}</td>
                  <td className="px-3 py-2">{c.bookingId ?? '—'}</td>
                  <td className="px-3 py-2">{c.status}</td>
                  <td className="px-3 py-2">{new Date(c.date).toLocaleString()}</td>
                  <td className="max-w-md px-3 py-2 text-slate-700">{c.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No complaints submitted.</p>}
        </div>
      </div>
    </div>
  )
}
