import { useQuery } from '@tanstack/react-query'
import { API_BASE_URL } from '../api/client'
import { getDrivers, getLines, getPassengers, getRoutes, getShuttles } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { PageHeader } from '../components/PageHeader'
import { todayString } from '../utils/forms'

export function SystemCheckPage() {
  const { token, user } = useAuth()
  const today = todayString()
  const lines = useQuery({ queryKey: ['check-lines'], queryFn: () => getLines(token) })
  const passengers = useQuery({ queryKey: ['check-passengers'], queryFn: () => getPassengers(token) })
  const drivers = useQuery({ queryKey: ['check-drivers'], queryFn: () => getDrivers(token) })
  const shuttles = useQuery({ queryKey: ['check-shuttles'], queryFn: () => getShuttles(token) })
  const routes = useQuery({ queryKey: ['check-routes', today], queryFn: () => getRoutes(token, today) })
  const queries = [lines, passengers, drivers, shuttles, routes]
  const isLoading = queries.some((query) => query.isLoading)
  const errors = queries.filter((query) => query.isError).map((query) => query.error.message)
  const demoLines = (lines.data || []).filter((line) => line.line_name.includes('Demo'))
  const demoPassengers = (passengers.data || []).filter((passenger) => passenger.full_name.includes('Demo'))
  const demoDrivers = (drivers.data || []).filter((driver) => driver.full_name.includes('Demo'))
  const demoShuttles = (shuttles.data || []).filter((shuttle) => shuttle.license_plate.includes('DEMO'))

  return (
    <>
      <PageHeader eyebrow="Test" title="Sistem Kontrol" />
      <section className="panel">
        <h2>Baglanti</h2>
        <div className="status-row">
          <span>API: {API_BASE_URL}</span>
          <span>Kullanici: {user?.email}</span>
          <span>Rol: {user?.role}</span>
        </div>
        {isLoading ? <p className="list-summary">Veriler yukleniyor...</p> : null}
        {errors.length ? <p className="error-text">API hatasi: {errors.join(' | ')}</p> : null}
      </section>

      <section className="metric-grid">
        <article className="metric-card"><span>Hat</span><strong>{lines.data?.length ?? 0}</strong><small>{demoLines.length} demo</small></article>
        <article className="metric-card"><span>Personel</span><strong>{passengers.data?.length ?? 0}</strong><small>{demoPassengers.length} demo</small></article>
        <article className="metric-card"><span>Surucu</span><strong>{drivers.data?.length ?? 0}</strong><small>{demoDrivers.length} demo</small></article>
        <article className="metric-card"><span>Servis</span><strong>{shuttles.data?.length ?? 0}</strong><small>{demoShuttles.length} demo</small></article>
        <article className="metric-card"><span>Bugunku rota</span><strong>{routes.data?.length ?? 0}</strong><small>{today}</small></article>
      </section>

      <section className="split-grid">
        <CheckList title="Demo Hatlar" items={demoLines.map((line) => line.line_name)} />
        <CheckList title="Demo Personel" items={demoPassengers.map((passenger) => passenger.full_name)} />
        <CheckList title="Demo Suruculer" items={demoDrivers.map((driver) => driver.full_name)} />
        <CheckList title="Demo Servisler" items={demoShuttles.map((shuttle) => shuttle.license_plate)} />
      </section>
    </>
  )
}

function CheckList({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {items.length ? (
        <ul className="plain-list">
          {items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      ) : (
        <p className="empty-state">Kayit bulunamadi</p>
      )}
    </section>
  )
}
