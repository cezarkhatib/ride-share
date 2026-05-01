import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function RideSearchPage() {
  const { hasRole } = useAuth()
  const [filters, setFilters] = useState({ departure: '', destination: '', date: '', maxPrice: '' })
  const [rides, setRides] = useState([])
  const [msg, setMsg] = useState('')

  async function search(e) {
    e?.preventDefault()
    setMsg('')
    const params = {}
    if (filters.departure) params.departure = filters.departure
    if (filters.destination) params.destination = filters.destination
    if (filters.date) params.date = filters.date
    if (filters.maxPrice) params.maxPrice = filters.maxPrice
    try {
      const { data } = await api.get('/api/rides', { params })
      setRides(data || [])
    } catch {
      setMsg('Could not search rides.')
    }
  }

  useEffect(() => {
    search()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function book(rideId, seats = 1) {
    setMsg('')
    if (!hasRole('Passenger')) {
      setMsg('Only passengers can book seats.')
      return
    }
    try {
      await api.post('/api/bookings/ride', { rideId, numberOfSeats: seats })
      setMsg('Booking requested (pending driver approval).')
      await search()
    } catch (e) {
      setMsg(e.response?.data?.message || 'Booking failed.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find a ride</h1>
        <p className="text-sm text-slate-600">Filter active rides and book seats as a passenger.</p>
      </div>

      <form onSubmit={search} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
        <input
          placeholder="Departure"
          value={filters.departure}
          onChange={(e) => setFilters({ ...filters, departure: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-1"
        />
        <input
          placeholder="Destination"
          value={filters.destination}
          onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-1"
        />
        <input
          type="date"
          value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-1"
        />
        <input
          type="number"
          placeholder="Max price"
          value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-1"
        />
        <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Search
        </button>
      </form>

      {msg && <div className="rounded-lg bg-slate-900 px-4 py-3 text-sm text-white">{msg}</div>}

      <div className="grid gap-4 md:grid-cols-2">
        {rides.map((ride) => (
          <div key={ride.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-slate-900">
                  {ride.departure} → {ride.destination}
                </p>
                <p className="text-sm text-slate-600">{new Date(ride.dateTime).toLocaleString()}</p>
                <p className="mt-2 text-xs text-slate-500">Driver: {ride.driverName}</p>
                <p className="text-xs text-slate-500">{ride.availableSeats} seats · ${Number(ride.price).toFixed(2)} per seat</p>
              </div>
              <button
                type="button"
                disabled={!hasRole('Passenger')}
                onClick={() => book(ride.id, 1)}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Book 1 seat
              </button>
            </div>
            {!hasRole('Passenger') && (
              <p className="mt-3 text-xs text-amber-700">Log in as a passenger to book seats.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
