import { useEffect, useState } from 'react'
import api from '../api/axios'

export default function VehicleOwnerDashboard() {
  const [vehicles, setVehicles] = useState([])
  const [requests, setRequests] = useState([])
  const [msg, setMsg] = useState('')
  const [form, setForm] = useState({
    model: '',
    plateNumber: '',
    location: '',
    pricePerDay: 50,
    available: true,
    imageUrl: '',
  })

  async function refresh() {
    const [mv, rq] = await Promise.all([api.get('/api/vehicles/my-vehicles'), api.get('/api/bookings/owner-requests')])
    setVehicles(mv.data || [])
    setRequests(rq.data || [])
  }

  useEffect(() => {
    refresh().catch(() => setMsg('Could not load owner data.'))
  }, [])

  async function addVehicle(e) {
    e.preventDefault()
    setMsg('')
    try {
      await api.post('/api/vehicles', {
        model: form.model,
        plateNumber: form.plateNumber,
        location: form.location,
        pricePerDay: Number(form.pricePerDay),
        available: form.available,
        imageUrl: form.imageUrl || null,
      })
      setMsg('Vehicle listed.')
      setForm({ ...form, model: '', plateNumber: '', location: '', imageUrl: '' })
      await refresh()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not add vehicle.')
    }
  }

  async function removeListing(id) {
    setMsg('')
    try {
      await api.delete(`/api/vehicles/${id}`)
      setMsg('Listing removed.')
      await refresh()
    } catch {
      setMsg('Could not remove listing.')
    }
  }

  async function approve(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/approve`)
      setMsg('Rental approved.')
      await refresh()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Approve failed.')
    }
  }

  async function reject(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/reject`)
      setMsg('Rental rejected.')
      await refresh()
    } catch {
      setMsg('Reject failed.')
    }
  }

  async function complete(id) {
    setMsg('')
    try {
      await api.put(`/api/bookings/${id}/complete`)
      setMsg('Rental completed.')
      await refresh()
    } catch {
      setMsg('Complete failed.')
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Vehicle owner dashboard</h1>
        <p className="text-sm text-slate-600">List cars and manage rental requests.</p>
      </div>

      {msg && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">{msg}</div>}

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Add vehicle</h2>
          <form onSubmit={addVehicle} className="mt-4 space-y-3">
            <input
              required
              placeholder="Model"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Plate number (unique)"
              value={form.plateNumber}
              onChange={(e) => setForm({ ...form, plateNumber: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0.01}
              step="0.01"
              value={form.pricePerDay}
              onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
              />
              Available for rental
            </label>
            <input
              placeholder="Image URL (optional)"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              Save listing
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Rental requests</h2>
          <div className="mt-4 space-y-3">
            {requests.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-900">{b.routeOrVehicle}</p>
                    <p className="text-xs text-slate-600">{b.userName}</p>
                    <p className="text-xs text-slate-600">
                      {b.startDate && new Date(b.startDate).toLocaleDateString()} –{' '}
                      {b.endDate && new Date(b.endDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs font-semibold">{b.status}</p>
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
            {requests.length === 0 && <p className="text-sm text-slate-500">No rental requests.</p>}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">My vehicles</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Model</th>
                <th className="px-3 py-2">Plate</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">$/day</th>
                <th className="px-3 py-2">Available</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="px-3 py-2 font-medium">{v.model}</td>
                  <td className="px-3 py-2">{v.plateNumber}</td>
                  <td className="px-3 py-2">{v.location}</td>
                  <td className="px-3 py-2">${Number(v.pricePerDay).toFixed(2)}</td>
                  <td className="px-3 py-2">{v.available ? 'Yes' : 'No'}</td>
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => removeListing(v.id)} className="text-red-600 hover:underline">
                      Remove
                    </button>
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
