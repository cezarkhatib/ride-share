import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function VehicleSearchPage() {
  const { hasRole } = useAuth()
  const [filters, setFilters] = useState({ location: '', model: '', maxPrice: '', available: 'true' })
  const [vehicles, setVehicles] = useState([])
  const [msg, setMsg] = useState('')
  const [rentForm, setRentForm] = useState({ vehicleId: '', startDate: '', endDate: '' })

  async function search(e) {
    e?.preventDefault()
    setMsg('')
    const params = {}
    if (filters.location) params.location = filters.location
    if (filters.model) params.model = filters.model
    if (filters.maxPrice) params.maxPrice = filters.maxPrice
    if (filters.available === 'true') params.available = true
    if (filters.available === 'false') params.available = false
    try {
      const { data } = await api.get('/api/vehicles', { params })
      setVehicles(data || [])
    } catch {
      setMsg('Could not load vehicles.')
    }
  }

  useEffect(() => {
    search()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function reserve() {
    setMsg('')
    if (!hasRole('Renter')) {
      setMsg('Only renters can reserve vehicles.')
      return
    }
    try {
      await api.post('/api/bookings/rental', {
        vehicleId: Number(rentForm.vehicleId),
        startDate: rentForm.startDate,
        endDate: rentForm.endDate,
      })
      setMsg('Rental requested (pending owner approval).')
    } catch (e) {
      setMsg(e.response?.data?.message || 'Reservation failed.')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Rent a car</h1>
        <p className="text-sm text-slate-600">Search vehicles and submit rental dates as a renter.</p>
      </div>

      <form onSubmit={search} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
        <input
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          placeholder="Model"
          value={filters.model}
          onChange={(e) => setFilters({ ...filters, model: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Max price / day"
          value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          value={filters.available}
          onChange={(e) => setFilters({ ...filters, available: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="true">Available only</option>
          <option value="false">Include unavailable</option>
          <option value="">Any</option>
        </select>
        <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Search
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Reserve (renter)</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-4">
          <select
            value={rentForm.vehicleId}
            onChange={(e) => setRentForm({ ...rentForm, vehicleId: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select vehicle</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.model} — {v.location}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={rentForm.startDate}
            onChange={(e) => setRentForm({ ...rentForm, startDate: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={rentForm.endDate}
            onChange={(e) => setRentForm({ ...rentForm, endDate: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={reserve}
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Request rental
          </button>
        </div>
      </div>

      {msg && <div className="rounded-lg bg-slate-900 px-4 py-3 text-sm text-white">{msg}</div>}

      <div className="grid gap-4 md:grid-cols-2">
        {vehicles.map((v) => (
          <div key={v.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex justify-between gap-4">
              <div>
                <p className="text-lg font-semibold text-slate-900">{v.model}</p>
                <p className="text-sm text-slate-600">{v.location}</p>
                <p className="mt-2 text-xs text-slate-500">Owner: {v.ownerName}</p>
                <p className="text-xs text-slate-500">{v.available ? 'Available' : 'Unavailable'}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-brand-700">${Number(v.pricePerDay).toFixed(2)}</p>
                <p className="text-xs text-slate-500">per day</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
