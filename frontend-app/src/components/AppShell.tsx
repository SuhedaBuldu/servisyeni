import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useAuth } from '../auth/AuthContext'

const adminNav = [
  { to: '/', label: 'Ozet' },
  { to: '/lines', label: 'Hatlar' },
  { to: '/passengers', label: 'Personel' },
  { to: '/drivers', label: 'Suruculer' },
  { to: '/shuttles', label: 'Servisler' },
  { to: '/routes', label: 'Rotalar' },
  { to: '/reports', label: 'Raporlar' },
  { to: '/map', label: 'Harita' },
  { to: '/check', label: 'Kontrol' },
]

const driverNav = [{ to: '/', label: 'Bugunku Rota' }]

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const links = user?.role === 'Driver' ? driverNav : adminNav

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-row">
          <span className="brand-mark">SR</span>
          <div>
            <strong>Servis Rota</strong>
            <span>{user?.full_name}</span>
          </div>
        </div>
        <nav className="side-nav">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="ghost-button" onClick={logout}>
          Cikis
        </button>
      </aside>
      <section className="workspace">{children}</section>
    </main>
  )
}
