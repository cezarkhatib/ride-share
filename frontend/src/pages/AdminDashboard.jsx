import { useEffect, useState } from 'react'
import api from '../api/axios'

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [rides, setRides] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [complaints, setComplaints] = useState([])
  const [msg, setMsg] = useState('')

  async function refresh() {
    const [st, u, r, v, b, p, c] = await Promise.all([
      api.get('/api/admin/stats'),
      api.get('/api/users'),
      api.get('/api/admin/rides'),
      api.get('/api/admin/vehicles'),
      api.get('/api/admin/bookings'),
      api.get('/api/payments'),
      api.get('/api/complaints'),
    ])
    setStats(st.data)
    setUsers(u.data || [])
    setRides(r.data || [])
    setVehicles(v.data || [])
    setBookings(b.data || [])
    setPayments(p.data || [])
    setComplaints(c.data || [])
  }

  useEffect(() => {
    refresh().catch(() => setMsg('Could not load admin data.'))
  }, [])

  async function suspendUser(id) {
    setMsg('')
    try {
      await api.put(`/api/users/${id}/suspend`)
      setMsg('User suspended.')
      await refresh()
    } catch {
      setMsg('Suspend failed.')
    }
  }

  async function deleteUser(id) {
    setMsg('')
    try {
      await api.delete(`/api/users/${id}`)
      setMsg('User removed.')
      await refresh()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Delete failed.')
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

  async function removeVehicle(id) {
    setMsg('')
    try {
      await api.delete(`/api/vehicles/${id}`)
      setMsg('Vehicle listing removed.')
      await refresh()
    } catch {
      setMsg('Could not remove vehicle.')
    }
  }

  async function updateComplaint(id, status) {
    setMsg('')
    try {
      await api.put(`/api/complaints/${id}/status`, { status })
      setMsg('Complaint updated.')
      await refresh()
    } catch {
      setMsg('Update failed.')
    }
  }

  if (!stats) {
    return <p className="text-sm text-slate-600">{msg || 'Loading admin dashboard…'}</p>
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
        <p className="text-sm text-slate-600">Operational overview for demos.</p>
      </div>

      {msg && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">{msg}</div>}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Users" value={stats.totalUsers} />
        <StatCard label="Rides" value={stats.totalRides} />
        <StatCard label="Vehicles" value={stats.totalVehicles} />
        <StatCard label="Bookings" value={stats.totalBookings} />
        <StatCard label="Pending bookings" value={stats.pendingBookings} />
        <StatCard label="Completed bookings" value={stats.completedBookings} />
        <StatCard label="Payments" value={stats.totalPayments} />
        <StatCard label="Complaints" value={stats.totalComplaints} />
        <StatCard label="Revenue (paid)" value={`$${Number(stats.totalRevenue).toFixed(2)}`} />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Users</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">Name</th>
                <th className="px-2 py-2">Email</th>
                <th className="px-2 py-2">Role</th>
                <th className="px-2 py-2">Suspended</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-2 py-2">{u.id}</td>
                  <td className="px-2 py-2">
                    {u.firstName} {u.lastName}
                  </td>
                  <td className="px-2 py-2">{u.email}</td>
                  <td className="px-2 py-2">{u.role}</td>
                  <td className="px-2 py-2">{u.isSuspended ? 'Yes' : 'No'}</td>
                  <td className="space-x-2 px-2 py-2">
                    <button type="button" className="text-brand-700 hover:underline" onClick={() => suspendUser(u.id)}>
                      Suspend
                    </button>
                    <button type="button" className="text-red-700 hover:underline" onClick={() => deleteUser(u.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Rides</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">Route</th>
                <th className="px-2 py-2">When</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rides.map((r) => (
                <tr key={r.id}>
                  <td className="px-2 py-2">{r.id}</td>
                  <td className="px-2 py-2">
                    {r.departure} → {r.destination}
                  </td>
                  <td className="px-2 py-2">{new Date(r.dateTime).toLocaleString()}</td>
                  <td className="px-2 py-2">{r.status}</td>
                  <td className="px-2 py-2">
                    {r.status === 'Active' && (
                      <button type="button" className="text-red-700 hover:underline" onClick={() => cancelRide(r.id)}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Vehicles</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">Model</th>
                <th className="px-2 py-2">Owner</th>
                <th className="px-2 py-2">Available</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="px-2 py-2">{v.id}</td>
                  <td className="px-2 py-2">{v.model}</td>
                  <td className="px-2 py-2">{v.ownerName}</td>
                  <td className="px-2 py-2">{v.available ? 'Yes' : 'No'}</td>
                  <td className="px-2 py-2">
                    <button type="button" className="text-red-700 hover:underline" onClick={() => removeVehicle(v.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Bookings</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">User</th>
                <th className="px-2 py-2">Type</th>
                <th className="px-2 py-2">Details</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-2 py-2">{b.id}</td>
                  <td className="px-2 py-2">{b.userName}</td>
                  <td className="px-2 py-2">{b.bookingType}</td>
                  <td className="px-2 py-2">{b.routeOrVehicle}</td>
                  <td className="px-2 py-2">{b.status}</td>
                  <td className="px-2 py-2">${Number(b.totalPrice).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Payments</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">Booking</th>
                <th className="px-2 py-2">Amount</th>
                <th className="px-2 py-2">Method</th>
                <th className="px-2 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-2 py-2">{p.id}</td>
                  <td className="px-2 py-2">{p.bookingId}</td>
                  <td className="px-2 py-2">${Number(p.amount).toFixed(2)}</td>
                  <td className="px-2 py-2">{p.method}</td>
                  <td className="px-2 py-2">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Complaints</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-left font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-2 py-2">ID</th>
                <th className="px-2 py-2">User</th>
                <th className="px-2 py-2">Status</th>
                <th className="px-2 py-2">Description</th>
                <th className="px-2 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.map((c) => (
                <tr key={c.id}>
                  <td className="px-2 py-2">{c.id}</td>
                  <td className="px-2 py-2">{c.userName}</td>
                  <td className="px-2 py-2">{c.status}</td>
                  <td className="max-w-md px-2 py-2">{c.description}</td>
                  <td className="space-x-1 px-2 py-2">
                    {['Open', 'InProgress', 'Resolved', 'Rejected'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="text-brand-700 hover:underline"
                        onClick={() => updateComplaint(c.id, s)}
                      >
                        {s}
                      </button>
                    ))}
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
