import { Navigate, Route, Routes } from 'react-router'
import './App.css'
import { AppShell } from './components/AppShell'
import { useAuth } from './auth/AuthContext'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { DriverRoutesPage } from './pages/DriverRoutesPage'
import { DriversPage } from './pages/DriversPage'
import { LinesPage } from './pages/LinesPage'
import { LoginPage } from './pages/LoginPage'
import { MapPage } from './pages/MapPage'
import { PassengersPage } from './pages/PassengersPage'
import { ReportsPage } from './pages/ReportsPage'
import { RoutesPage } from './pages/RoutesPage'
import { ShuttlesPage } from './pages/ShuttlesPage'
import { SystemCheckPage } from './pages/SystemCheckPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  )
}

function ProtectedRoutes() {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role === 'Driver') {
    return (
      <AppShell>
        <Routes>
          <Route path="/" element={<DriverRoutesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<AdminDashboardPage />} />
        <Route path="/lines" element={<LinesPage />} />
        <Route path="/passengers" element={<PassengersPage />} />
        <Route path="/drivers" element={<DriversPage />} />
        <Route path="/shuttles" element={<ShuttlesPage />} />
        <Route path="/routes" element={<RoutesPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/check" element={<SystemCheckPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

export default App
