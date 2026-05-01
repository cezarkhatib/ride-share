import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../api/axios'
import { Car, Truck } from 'lucide-react'

export default function HomePage() {
  const [rides, setRides] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [r, v] = await Promise.all([api.get('/api/rides'), api.get('/api/vehicles')])
        if (!cancelled) {
          setRides((r.data || []).slice(0, 4))
          setVehicles((v.data || []).filter((x) => x.available).slice(0, 4))
        }
      } catch (e) {
        if (!cancelled) setError('Could not load listings. Is the API running?')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-700 px-8 py-14 text-white shadow-lg">
          <p className="text-sm font-medium uppercase tracking-wide text-brand-100">University prototype</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">Ride sharing & car rental</h1>
          <p className="mt-4 max-w-2xl text-lg text-brand-50">
            Connect drivers with passengers for carpools, and vehicle owners with renters—a single clean platform to
            search, book, pay (simulated), review, and report issues.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/rides"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-brand-700 shadow hover:bg-brand-50"
            >
              <Truck className="h-5 w-5" />
              Find a ride
            </Link>
            <Link
              to="/vehicles"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10"
            >
              <Car className="h-5 w-5" />
              Rent a car
            </Link>
            <Link to="/register" className="inline-flex items-center rounded-xl px-5 py-3 font-semibold text-brand-100 underline">
              Create account
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</div>
        )}

        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Sample rides</h2>
            <p className="mt-1 text-sm text-slate-600">Active listings from the API (requires backend & database).</p>
            <div className="mt-4 space-y-3">
              {rides.length === 0 && !error && (
                <p className="text-sm text-slate-500">No rides yet—seed data appears after first API startup.</p>
              )}
              {rides.map((ride) => (
                <div key={ride.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-900">
                        {ride.departure} → {ride.destination}
                      </p>
                      <p className="text-sm text-slate-500">{new Date(ride.dateTime).toLocaleString()}</p>
                      <p className="mt-1 text-xs text-slate-500">Driver: {ride.driverName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-brand-700">${Number(ride.price).toFixed(2)}</p>
                      <p className="text-xs text-slate-500">{ride.availableSeats} seats</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">Sample vehicles</h2>
            <p className="mt-1 text-sm text-slate-600">Available rentals near you.</p>
            <div className="mt-4 space-y-3">
              {vehicles.length === 0 && !error && (
                <p className="text-sm text-slate-500">No vehicles listed yet.</p>
              )}
              {vehicles.map((v) => (
                <div key={v.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-medium text-slate-900">{v.model}</p>
                      <p className="text-sm text-slate-500">{v.location}</p>
                      <p className="mt-1 text-xs text-slate-500">Owner: {v.ownerName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-brand-700">${Number(v.pricePerDay).toFixed(2)}/day</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
