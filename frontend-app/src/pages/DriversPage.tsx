import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createDriver, deactivateDriver, getDrivers, updateDriver } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { StatusFilter, type StatusFilterValue } from '../components/StatusFilter'
import { formValues } from '../utils/forms'

export function DriversPage() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all')
  const drivers = useQuery({ queryKey: ['drivers'], queryFn: () => getDrivers(token) })
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['drivers'] })
  const createMutation = useMutation({ mutationFn: (payload: Record<string, unknown>) => createDriver(token, payload), onSuccess: invalidate })
  const updateMutation = useMutation({ mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) => updateDriver(token, id, payload), onSuccess: invalidate })
  const deleteMutation = useMutation({ mutationFn: (id: number) => deactivateDriver(token, id), onSuccess: invalidate })
  const visibleDrivers = (drivers.data || []).filter((driver) => {
    if (statusFilter === 'active') return driver.is_active
    if (statusFilter === 'inactive') return !driver.is_active
    return true
  })
  const activeCount = (drivers.data || []).filter((driver) => driver.is_active).length
  const inactiveCount = (drivers.data || []).length - activeCount

  return (
    <>
      <PageHeader eyebrow="Admin" title="Suruculer" />
      <form className="toolbar-form" onSubmit={(event) => { event.preventDefault(); createMutation.mutate(formValues(event.currentTarget)); event.currentTarget.reset() }}>
        <input name="full_name" placeholder="Ad soyad" required />
        <input name="email" placeholder="E-posta" type="email" required />
        <input name="password" placeholder="Sifre" type="password" required />
        <input name="phone_number" placeholder="Telefon" />
        <button type="submit">Surucu Ekle</button>
      </form>
      <StatusFilter value={statusFilter} onChange={setStatusFilter} />
      <p className="list-summary">Toplam {drivers.data?.length ?? 0} surucu: {activeCount} aktif, {inactiveCount} pasif.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Surucu</th><th>E-posta</th><th>Telefon</th><th>Durum</th><th>Islem</th></tr></thead>
          <tbody>
            {visibleDrivers.map((driver) => (
              <tr key={driver.id}>
                <td>{driver.full_name}</td>
                <td>{driver.email}</td>
                <td>{driver.phone_number || '-'}</td>
                <td><StatusBadge active={driver.is_active} /></td>
                <td className="actions">
                  <button type="button" className="secondary" onClick={() => updateMutation.mutate({ id: driver.id, payload: { full_name: driver.full_name, is_active: true } })}>Aktif Yap</button>
                  <button type="button" className="danger" onClick={() => deleteMutation.mutate(driver.id)}>Pasife Al</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visibleDrivers.length ? <EmptyState message="Bu filtrede surucu kaydi yok" /> : null}
      </div>
    </>
  )
}
