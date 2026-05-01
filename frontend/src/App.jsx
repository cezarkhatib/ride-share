import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AuthenticatedLayout from './layouts/AuthenticatedLayout'
import PublicLayout from './layouts/PublicLayout'
import RoleRoute from './components/RoleRoute'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProfilePage from './pages/ProfilePage'
import MyBookingsPage from './pages/MyBookingsPage'
import RideSearchPage from './pages/RideSearchPage'
import DriverDashboard from './pages/DriverDashboard'
import VehicleSearchPage from './pages/VehicleSearchPage'
import VehicleOwnerDashboard from './pages/VehicleOwnerDashboard'
import PaymentsPage from './pages/PaymentsPage'
import ReviewsPage from './pages/ReviewsPage'
import ComplaintsPage from './pages/ComplaintsPage'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<AuthenticatedLayout />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/rides" element={<RideSearchPage />} />
            <Route path="/vehicles" element={<VehicleSearchPage />} />
            <Route path="/my-bookings" element={<MyBookingsPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />
            <Route
              path="/driver-dashboard"
              element={
                <RoleRoute roles={['Driver']}>
                  <DriverDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/owner-dashboard"
              element={
                <RoleRoute roles={['VehicleOwner']}>
                  <VehicleOwnerDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/admin-dashboard"
              element={
                <RoleRoute roles={['Admin']}>
                  <AdminDashboard />
                </RoleRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
