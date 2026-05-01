import { useEffect, useState } from 'react'
import api from '../api/axios'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' })
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function load() {
    const { data } = await api.get('/api/users/me')
    setProfile(data)
    setForm({ firstName: data.firstName, lastName: data.lastName, phone: data.phone })
  }

  useEffect(() => {
    load().catch(() => setErr('Could not load profile.'))
  }, [])

  async function save(e) {
    e.preventDefault()
    setErr('')
    setMsg('')
    try {
      const { data } = await api.put('/api/users/me', form)
      setProfile(data)
      setMsg('Profile updated.')
    } catch {
      setErr('Update failed.')
    }
  }

  if (!profile) {
    return <p className="text-sm text-slate-600">{err || 'Loading…'}</p>
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-600">
          Role: <span className="font-medium">{profile.role}</span> · Rating:{' '}
          <span className="font-medium">{Number(profile.rating).toFixed(2)}</span>
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {msg && <div className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{msg}</div>}
        {err && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</div>}
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Email</label>
            <input disabled value={profile.email} className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700">First name</label>
              <input
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Last name</label>
              <input
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">Phone</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Save changes
          </button>
        </form>
      </div>
    </div>
  )
}
