import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function ReviewsPage() {
  const { user, hasRole } = useAuth()
  const [completed, setCompleted] = useState([])
  const [selectedBookingId, setSelectedBookingId] = useState('')
  const [counterpartyId, setCounterpartyId] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviews, setReviews] = useState([])
  const [msg, setMsg] = useState('')

  async function loadBookings() {
    const { data } = await api.get('/api/bookings/my-bookings')
    setCompleted((data || []).filter((b) => b.status === 'Completed'))
  }

  async function loadReviews() {
    if (!user?.id) return
    const { data } = await api.get(`/api/reviews/user/${user.id}`)
    setReviews(data || [])
  }

  useEffect(() => {
    if (!hasRole('Passenger', 'Driver', 'Renter', 'VehicleOwner')) return
    loadBookings().catch(() => {})
    loadReviews().catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  async function resolveCounterparty(bookingId) {
    const b = completed.find((x) => String(x.id) === String(bookingId))
    if (!b) return
    if (b.bookingType === 'Ride' && b.rideId) {
      const { data } = await api.get(`/api/rides/${b.rideId}`)
      setCounterpartyId(String(data.driverId))
    } else if (b.bookingType === 'Rental' && b.vehicleId) {
      const { data } = await api.get(`/api/vehicles/${b.vehicleId}`)
      setCounterpartyId(String(data.ownerId))
    }
  }

  async function submitReview(e) {
    e.preventDefault()
    setMsg('')
    try {
      const b = completed.find((x) => String(x.id) === String(selectedBookingId))
      await api.post('/api/reviews', {
        reviewedUserId: Number(counterpartyId),
        rideId: b?.bookingType === 'Ride' ? b.rideId : null,
        vehicleId: b?.bookingType === 'Rental' ? b.vehicleId : null,
        rating: Number(rating),
        comment,
      })
      setMsg('Review submitted.')
      setComment('')
      await loadReviews()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Could not submit review.')
    }
  }

  if (!hasRole('Passenger', 'Driver', 'Renter', 'VehicleOwner')) {
    return <p className="text-sm text-slate-600">Reviews are not available for your role.</p>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-600">Leave feedback after a completed booking.</p>
      </div>

      <form onSubmit={submitReview} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Add review</h2>
        {msg && <p className="mt-3 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white">{msg}</p>}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-slate-700">Completed booking</label>
            <select
              required
              value={selectedBookingId}
              onChange={async (e) => {
                const v = e.target.value
                setSelectedBookingId(v)
                await resolveCounterparty(v)
              }}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select…</option>
              {completed.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id} — {b.bookingType} — {b.routeOrVehicle}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Reviewed user ID (driver / owner)</label>
            <input
              required
              value={counterpartyId}
              onChange={(e) => setCounterpartyId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-slate-500">Prefilled from your selection for demos.</p>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Rating (1–5)</label>
            <input
              type="number"
              min={1}
              max={5}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-slate-700">Comment</label>
            <textarea
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              rows={3}
            />
          </div>
        </div>
        <button type="submit" className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Submit review
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Reviews about you</h2>
        <div className="mt-4 space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-900">{r.reviewerName}</p>
                  <p className="text-xs text-slate-600">{new Date(r.date).toLocaleString()}</p>
                </div>
                <span className="rounded-full bg-brand-100 px-2 py-1 text-xs font-semibold text-brand-800">{r.rating}/5</span>
              </div>
              <p className="mt-2 text-slate-700">{r.comment}</p>
            </div>
          ))}
          {reviews.length === 0 && <p className="text-sm text-slate-500">No reviews yet.</p>}
        </div>
      </div>
    </div>
  )
}
