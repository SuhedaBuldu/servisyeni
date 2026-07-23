import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getDailySummary } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { MetricCard } from '../components/MetricCard'
import { PageHeader } from '../components/PageHeader'
import { todayString } from '../utils/forms'

export function ReportsPage() {
  const { token } = useAuth()
  const [date, setDate] = useState(todayString())
  const report = useQuery({ queryKey: ['reports', date], queryFn: () => getDailySummary(token, date) })

  return (
    <>
      <PageHeader eyebrow="Admin" title="Raporlar" />
      <div className="toolbar-form">
        <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </div>
      <section className="metric-grid">
        <MetricCard label="Toplam" value={report.data?.totals.total_routes ?? 0} />
        <MetricCard label="Planlanan" value={report.data?.totals.scheduled ?? 0} />
        <MetricCard label="Devam eden" value={report.data?.totals.in_progress ?? 0} />
        <MetricCard label="Tamamlanan" value={report.data?.totals.completed ?? 0} />
        <MetricCard label="Iptal" value={report.data?.totals.cancelled ?? 0} />
      </section>
      <section className="split-grid">
        <ReportTable title="Hat Bazli" rows={report.data?.by_line || []} />
        <ReportTable title="Surucu Bazli" rows={report.data?.by_driver || []} />
      </section>
    </>
  )
}

function ReportTable({ title, rows }: { title: string; rows: Array<{ id: string | number; name: string; total_routes: number; completed: number; cancelled: number }> }) {
  return (
    <div className="table-wrap">
      <h2 className="table-title">{title}</h2>
      <table>
        <thead><tr><th>Ad</th><th>Toplam</th><th>Tamamlanan</th><th>Iptal</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id}><td>{row.name}</td><td>{row.total_routes}</td><td>{row.completed}</td><td>{row.cancelled}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
