import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

function badge(status) {
  const map = {
    Pending: 'bg-amber-100 text-amber-900',
    Approved: 'bg-sky-100 text-sky-900',
    Rejected: 'bg-red-100 text-red-900',
    Cancelled: 'bg-slate-100 text-slate-700',
    Completed: 'bg-emerald-100 text-emerald-900',
  }
  return map[status] || 'bg-slate-100 text-slate-700'
}

export default function MyBookingsPage() {
  const { hasRole } = useAuth()
  const [rows, setRows] = useState([])
  const [msg, setMsg] = useState('')

  async function load() {
    const { data } = await api.get('/api/bookings/my-bookings')
    setRows(data || [])
  }

  useEffect(() => {
    if (!hasRole('Passenger', 'Renter')) return
    load().catch(() => setMsg('Could not load bookings.'))
  }, [hasRole])

  async function cancelBooking(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/cancel`)
      setMsg('Booking cancelled.')
      await load()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not cancel.')
    }
  }

  if (!hasRole('Passenger', 'Renter')) {
    return (
      <p className="text-sm text-slate-600">
        My bookings are available for passengers and renters.{' '}
        <Link to="/profile" className="text-brand-600 hover:underline">
          Profile
        </Link>
      </p>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>
        <p className="text-sm text-slate-600">Ride shares and rentals you requested.</p>
      </div>

      {msg && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">{msg}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3">{b.bookingType}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-900">{b.routeOrVehicle || '—'}</div>
                  {b.bookingType === 'Rental' && (
                    <div className="text-xs text-slate-500">
                      {b.startDate && new Date(b.startDate).toLocaleDateString()} –{' '}
                      {b.endDate && new Date(b.endDate).toLocaleDateString()}
                    </div>
                  )}
                  {b.bookingType === 'Ride' && b.numberOfSeats != null && (
                    <div className="text-xs text-slate-500">{b.numberOfSeats} seat(s)</div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${badge(b.status)}`}>{b.status}</span>
                </td>
                <td className="px-4 py-3">${Number(b.totalPrice).toFixed(2)}</td>
                <td className="space-x-2 px-4 py-3">
                  {b.status === 'Approved' && !b.hasPaid && (
                    <Link
                      to="/payments"
                      state={{ bookingId: b.id }}
                      className="text-brand-600 hover:underline"
                    >
                      Pay
                    </Link>
                  )}
                  {['Pending', 'Approved'].includes(b.status) && (
                    <button type="button" onClick={() => cancelBooking(b.id)} className="text-red-600 hover:underline">
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-4 py-8 text-center text-sm text-slate-500">No bookings yet.</p>}
      </div>
    </div>
  )
}
