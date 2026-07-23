import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createShuttle, deactivateShuttle, getDrivers, getLines, getShuttles, updateShuttle } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { StatusFilter, type StatusFilterValue } from '../components/StatusFilter'
import { formValues } from '../utils/forms'

export function ShuttlesPage() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all')
  const shuttles = useQuery({ queryKey: ['shuttles'], queryFn: () => getShuttles(token) })
  const drivers = useQuery({ queryKey: ['drivers'], queryFn: () => getDrivers(token) })
  const lines = useQuery({ queryKey: ['lines'], queryFn: () => getLines(token) })
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['shuttles'] })
  const createMutation = useMutation({ mutationFn: (payload: Record<string, unknown>) => createShuttle(token, payload), onSuccess: invalidate })
  const updateMutation = useMutation({ mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) => updateShuttle(token, id, payload), onSuccess: invalidate })
  const deleteMutation = useMutation({ mutationFn: (id: number) => deactivateShuttle(token, id), onSuccess: invalidate })
  const visibleShuttles = (shuttles.data || []).filter((shuttle) => {
    if (statusFilter === 'active') return shuttle.is_operational
    if (statusFilter === 'inactive') return !shuttle.is_operational
    return true
  })
  const activeCount = (shuttles.data || []).filter((shuttle) => shuttle.is_operational).length
  const inactiveCount = (shuttles.data || []).length - activeCount

  return (
    <>
      <PageHeader eyebrow="Admin" title="Servisler" />
      <form className="toolbar-form" onSubmit={(event) => { event.preventDefault(); createMutation.mutate(formValues(event.currentTarget)); event.currentTarget.reset() }}>
        <input name="license_plate" placeholder="Plaka" required />
        <input name="seat_capacity" placeholder="Koltuk" type="number" min="1" required />
        <input name="vehicle_model" placeholder="Model" />
        <select name="current_driver_id" required><option value="">Surucu sec</option>{(drivers.data || []).filter((driver) => driver.is_active).map((driver) => <option key={driver.id} value={driver.id}>{driver.full_name}</option>)}</select>
        <select name="line_id" required><option value="">Hat sec</option>{(lines.data || []).filter((line) => line.is_active).map((line) => <option key={line.id} value={line.id}>{line.line_name}</option>)}</select>
        <button type="submit">Servis Ekle</button>
      </form>
      <StatusFilter value={statusFilter} onChange={setStatusFilter} activeLabel="Operasyonel" inactiveLabel="Operasyon disi" />
      <p className="list-summary">Toplam {shuttles.data?.length ?? 0} servis: {activeCount} operasyonel, {inactiveCount} operasyon disi.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Plaka</th><th>Kapasite</th><th>Surucu</th><th>Hat</th><th>Durum</th><th>Islem</th></tr></thead>
          <tbody>
            {visibleShuttles.map((shuttle) => (
              <tr key={shuttle.id}>
                <td>{shuttle.license_plate}</td>
                <td>{shuttle.seat_capacity}</td>
                <td>{shuttle.Driver?.full_name || '-'}</td>
                <td>{shuttle.Line?.line_name || '-'}</td>
                <td><StatusBadge active={shuttle.is_operational} /></td>
                <td className="actions">
                  <button type="button" className="secondary" onClick={() => updateMutation.mutate({ id: shuttle.id, payload: { is_operational: true } })}>Aktif Yap</button>
                  <button type="button" className="danger" onClick={() => deleteMutation.mutate(shuttle.id)}>Pasife Al</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visibleShuttles.length ? <EmptyState message="Bu filtrede servis araci yok" /> : null}
      </div>
    </>
  )
}
