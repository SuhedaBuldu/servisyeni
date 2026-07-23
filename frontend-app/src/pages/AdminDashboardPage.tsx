import { useQuery } from '@tanstack/react-query'
import { getDailySummary, getDrivers, getLines, getPassengers, getShuttles } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { todayString } from '../utils/forms'

export function AdminDashboardPage() {
  const { token, user } = useAuth()
  const today = todayString()
  const summary = useQuery({ queryKey: ['reports', today], queryFn: () => getDailySummary(token, today) })
  const lines = useQuery({ queryKey: ['lines'], queryFn: () => getLines(token) })
  const passengers = useQuery({ queryKey: ['passengers'], queryFn: () => getPassengers(token) })
  const drivers = useQuery({ queryKey: ['drivers'], queryFn: () => getDrivers(token) })
  const shuttles = useQuery({ queryKey: ['shuttles'], queryFn: () => getShuttles(token) })
  const activeLines = (lines.data || []).filter((line) => line.is_active).length
  const activePassengers = (passengers.data || []).filter((passenger) => passenger.is_active).length
  const activeDrivers = (drivers.data || []).filter((driver) => driver.is_active).length
  const activeShuttles = (shuttles.data || []).filter((shuttle) => shuttle.is_operational).length

  return (
    <>
      <PageHeader eyebrow="Admin Paneli" title={`Hos geldin, ${user?.full_name || 'Admin'}`} />
      <section className="metric-grid">
        <MetricCard label="Hat" value={lines.data?.length ?? 0} detail={`${activeLines} aktif`} />
        <MetricCard label="Personel" value={passengers.data?.length ?? 0} detail={`${activePassengers} aktif`} />
        <MetricCard label="Surucu" value={drivers.data?.length ?? 0} detail={`${activeDrivers} aktif`} />
        <MetricCard label="Servis" value={shuttles.data?.length ?? 0} detail={`${activeShuttles} operasyonel`} />
        <MetricCard label="Bugunku rota" value={summary.data?.totals.total_routes ?? 0} />
      </section>
      <section className="panel">
        <h2>Operasyon Ozeti</h2>
        <div className="status-row">
          <span>Planlanan: {summary.data?.totals.scheduled ?? 0}</span>
          <span>Devam eden: {summary.data?.totals.in_progress ?? 0}</span>
          <span>Tamamlanan: {summary.data?.totals.completed ?? 0}</span>
          <span>Iptal: {summary.data?.totals.cancelled ?? 0}</span>
        </div>
      </section>
    </>
  )
}
