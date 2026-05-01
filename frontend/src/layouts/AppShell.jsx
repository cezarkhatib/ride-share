import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  Car,
  CircleUser,
  ClipboardList,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquareWarning,
  Shield,
  Star,
  Truck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const linkCls =
  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900'
const activeCls = 'bg-brand-50 text-brand-700 hover:bg-brand-50 hover:text-brand-700'

export default function AppShell() {
  const { user, logout, hasRole } = useAuth()

  const navItems = [
    { to: '/', label: 'Home', icon: Home, show: true },
    { to: '/rides', label: 'Find rides', icon: Truck, show: true },
    { to: '/vehicles', label: 'Rent a car', icon: Car, show: true },
    { to: '/my-bookings', label: 'My bookings', icon: ClipboardList, show: hasRole('Passenger', 'Renter') },
    { to: '/payments', label: 'Payments', icon: CreditCard, show: hasRole('Passenger', 'Renter') },
    { to: '/reviews', label: 'Reviews', icon: Star, show: hasRole('Passenger', 'Driver', 'Renter', 'VehicleOwner') },
    { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning, show: true },
    { to: '/profile', label: 'Profile', icon: CircleUser, show: true },
    { to: '/driver-dashboard', label: 'Driver dashboard', icon: LayoutDashboard, show: hasRole('Driver') },
    { to: '/owner-dashboard', label: 'Owner dashboard', icon: LayoutDashboard, show: hasRole('VehicleOwner') },
    { to: '/admin-dashboard', label: 'Admin', icon: Shield, show: hasRole('Admin') },
  ]

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="flex h-14 items-center border-b border-slate-100 px-4 font-semibold text-brand-700">
          RideShare
        </div>
        <nav className="space-y-1 p-3">
          {navItems
            .filter((x) => x.show)
            .map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => `${linkCls} ${isActive ? activeCls : ''}`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
          <Link to="/" className="font-semibold text-brand-700 lg:hidden">
            RideShare
          </Link>
          <div className="ml-auto flex items-center gap-3">
            {user && (
              <span className="hidden text-sm text-slate-600 sm:inline">
                {user.fullName}{' '}
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{user.role}</span>
              </span>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
