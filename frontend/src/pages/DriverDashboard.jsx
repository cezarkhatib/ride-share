import { useEffect, useState } from 'react'
import api from '../api/axios'

export default function DriverDashboard() {
  const [rides, setRides] = useState([])
  const [requests, setRequests] = useState([])
  const [msg, setMsg] = useState('')
  const [form, setForm] = useState({
    departure: '',
    destination: '',
    dateTime: '',
    availableSeats: 3,
    price: 25,
  })

  async function refresh() {
    const [mr, dr] = await Promise.all([api.get('/api/rides/my-rides'), api.get('/api/bookings/driver-requests')])
    setRides(mr.data || [])
    setRequests(dr.data || [])
  }

  useEffect(() => {
    refresh().catch(() => setMsg('Could not load driver data.'))
  }, [])

  async function createRide(e) {
    e.preventDefault()
    setMsg('')
    try {
      await api.post('/api/rides', {
        departure: form.departure,
        destination: form.destination,
        dateTime: form.dateTime,
        availableSeats: Number(form.availableSeats),
        price: Number(form.price),
      })
      setMsg('Ride created.')
      setForm({ ...form, departure: '', destination: '', dateTime: '' })
      await refresh()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not create ride.')
    }
  }

  async function cancelRide(id) {
    setMsg('')
    try {
      await api.delete(`/api/rides/${id}`)
      setMsg('Ride cancelled.')
      await refresh()
    } catch {
      setMsg('Could not cancel ride.')
    }
  }

  async function approve(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/approve`)
      setMsg('Booking approved.')
      await refresh()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Approve failed.')
    }
  }

  async function reject(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/reject`)
      setMsg('Booking rejected.')
      await refresh()
    } catch {
      setMsg('Reject failed.')
    }
  }

  async function complete(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/complete`)
      setMsg('Booking completed.')
      await refresh()
    } catch {
      setMsg('Complete failed.')
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Driver dashboard</h1>
        <p className="text-sm text-slate-600">Post rides and manage passenger requests.</p>
      </div>

      {msg && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">{msg}</div>}

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Create ride</h2>
          <form onSubmit={createRide} className="mt-4 space-y-3">
            <input
              required
              placeholder="Departure"
              value={form.departure}
              onChange={(e) => setForm({ ...form, departure: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Destination"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="datetime-local"
              value={form.dateTime}
              onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={1}
                value={form.availableSeats}
                onChange={(e) => setForm({ ...form, availableSeats: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              Publish ride
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Passenger requests</h2>
          <div className="mt-4 space-y-3">
            {requests.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-900">{b.routeOrVehicle}</p>
                    <p className="text-xs text-slate-600">{b.userName}</p>
                    <p className="text-xs text-slate-600">
                      Seats: {b.numberOfSeats} · ${Number(b.totalPrice).toFixed(2)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-700">{b.status}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    {b.status === 'Pending' && (
                      <>
                        <button type="button" onClick={() => approve(b.id)} className="text-xs text-brand-700 hover:underline">
                          Approve
                        </button>
                        <button type="button" onClick={() => reject(b.id)} className="text-xs text-red-700 hover:underline">
                          Reject
                        </button>
                      </>
                    )}
                    {b.status === 'Approved' && (
                      <button type="button" onClick={() => complete(b.id)} className="text-xs text-emerald-700 hover:underline">
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {requests.length === 0 && <p className="text-sm text-slate-500">No booking requests.</p>}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">My rides</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Route</th>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Seats</th>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rides.map((r) => (
                <tr key={r.id}>
                  <td className="px-3 py-2 font-medium text-slate-900">
                    {r.departure} → {r.destination}
                  </td>
                  <td className="px-3 py-2">{new Date(r.dateTime).toLocaleString()}</td>
                  <td className="px-3 py-2">{r.availableSeats}</td>
                  <td className="px-3 py-2">${Number(r.price).toFixed(2)}</td>
                  <td className="px-3 py-2">{r.status}</td>
                  <td className="px-3 py-2">
                    {r.status === 'Active' && (
                      <button type="button" onClick={() => cancelRide(r.id)} className="text-red-600 hover:underline">
                        Cancel ride
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
