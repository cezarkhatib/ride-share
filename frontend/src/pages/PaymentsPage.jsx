import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function PaymentsPage() {
  const { hasRole } = useAuth()
  const location = useLocation()
  const [payments, setPayments] = useState([])
  const [bookingId, setBookingId] = useState('')
  const [method, setMethod] = useState('OnlineDemo')
  const [msg, setMsg] = useState('')

  async function load() {
    const { data } = await api.get('/api/payments/my-payments')
    setPayments(data || [])
  }

  useEffect(() => {
    if (!hasRole('Passenger', 'Renter')) return
    load().catch(() => setMsg('Could not load payments.'))
    if (location.state?.bookingId) {
      setBookingId(String(location.state.bookingId))
    }
  }, [hasRole, location.state])

  async function pay(e) {
    e.preventDefault()
    setMsg('')
    try {
      await api.post('/api/payments', { bookingId: Number(bookingId), method })
      setMsg('Payment successful (simulated).')
      await load()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Payment failed.')
    }
  }

  if (!hasRole('Passenger', 'Renter')) {
    return <p className="text-sm text-slate-600">Payments are available for passengers and renters.</p>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
        <p className="text-sm text-slate-600">Simulated checkout — no real card processing.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={pay} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Pay for a booking</h2>
          {msg && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{msg}</p>}
          <div className="mt-4 space-y-3">
            <div>
              <label className="text-sm font-medium text-slate-700">Booking ID</label>
              <input
                required
                type="number"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="OnlineDemo">OnlineDemo</option>
              </select>
            </div>
            <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              Submit payment
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">History</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Booking</th>
                  <th className="px-3 py-2">Amount</th>
                  <th className="px-3 py-2">Method</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2">{p.bookingId}</td>
                    <td className="px-3 py-2">${Number(p.amount).toFixed(2)}</td>
                    <td className="px-3 py-2">{p.method}</td>
                    <td className="px-3 py-2">{p.status}</td>
                    <td className="px-3 py-2">{new Date(p.transactionDate).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payments.length === 0 && <p className="py-6 text-center text-sm text-slate-500">No payments yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
