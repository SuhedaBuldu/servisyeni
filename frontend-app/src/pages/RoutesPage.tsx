import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { generateRoutes, getLines, getRoutes, updateRouteStatus } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import type { RouteStatus } from '../types'
import { formValues, todayString } from '../utils/forms'

export function RoutesPage() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const today = todayString()
  const lines = useQuery({ queryKey: ['lines'], queryFn: () => getLines(token) })
  const routes = useQuery({ queryKey: ['routes', today], queryFn: () => getRoutes(token, today) })
  const generateMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => generateRoutes(token, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routes'] }),
  })
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: RouteStatus }) => updateRouteStatus(token, id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routes'] }),
  })

  return (
    <>
      <PageHeader eyebrow="Admin" title="Rotalar" />
      <form className="toolbar-form" onSubmit={(event) => { event.preventDefault(); generateMutation.mutate(formValues(event.currentTarget)) }}>
        <input name="route_date" type="date" defaultValue={today} required />
        <select name="line_id" required><option value="">Hat sec</option>{(lines.data || []).filter((line) => line.is_active).map((line) => <option key={line.id} value={line.id}>{line.line_name}</option>)}</select>
        <button type="submit">Rota Olustur</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Sira</th><th>Personel</th><th>Servis</th><th>Surucu</th><th>Durum</th><th>Islem</th></tr></thead>
          <tbody>
            {(routes.data || []).map((route) => (
              <tr key={route.id}>
                <td>{route.sequence_number}</td>
                <td>{route.passenger?.full_name || '-'}</td>
                <td>{route.shuttle?.license_plate || '-'}</td>
                <td>{route.shuttle?.driver?.full_name || '-'}</td>
                <td><StatusBadge status={route.route_status} /></td>
                <td className="actions">
                  {route.route_status === 'Scheduled' ? <button type="button" className="secondary" onClick={() => statusMutation.mutate({ id: route.id, status: 'InProgress' })}>Baslat</button> : null}
                  {route.route_status === 'Scheduled' || route.route_status === 'InProgress' ? <button type="button" className="secondary" onClick={() => statusMutation.mutate({ id: route.id, status: 'Completed' })}>Tamamla</button> : null}
                  {route.route_status === 'Scheduled' || route.route_status === 'InProgress' ? <button type="button" className="danger" onClick={() => statusMutation.mutate({ id: route.id, status: 'Cancelled' })}>Iptal</button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!routes.data?.length ? <EmptyState message="Bugun icin rota kaydi yok" /> : null}
      </div>
    </>
  )
}
