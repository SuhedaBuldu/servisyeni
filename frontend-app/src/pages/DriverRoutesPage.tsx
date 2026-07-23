import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDriverRoutes, updateDriverRouteStatus } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import type { RouteStatus } from '../types'
import { todayString } from '../utils/forms'

export function DriverRoutesPage() {
  const { token, user } = useAuth()
  const queryClient = useQueryClient()
  const today = todayString()
  const routes = useQuery({ queryKey: ['driver-routes', today], queryFn: () => getDriverRoutes(token, today) })
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: RouteStatus }) => updateDriverRouteStatus(token, id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['driver-routes'] }),
  })

  return (
    <>
      <PageHeader eyebrow="Sofor Paneli" title={`Bugunku rota, ${user?.full_name || ''}`} />
      <div className="table-wrap">
        <table>
          <thead><tr><th>Sira</th><th>Personel</th><th>Adres</th><th>Telefon</th><th>Durum</th><th>Islem</th></tr></thead>
          <tbody>
            {(routes.data || []).map((route) => (
              <tr key={route.id}>
                <td>{route.sequence_number}</td>
                <td>{route.passenger?.full_name || '-'}</td>
                <td>{route.passenger?.home_address || '-'}</td>
                <td>{route.passenger?.phone_number || '-'}</td>
                <td><StatusBadge status={route.route_status} /></td>
                <td className="actions">
                  {route.route_status === 'Scheduled' ? <button type="button" className="secondary" onClick={() => statusMutation.mutate({ id: route.id, status: 'InProgress' })}>Aldim</button> : null}
                  {route.route_status === 'Scheduled' || route.route_status === 'InProgress' ? <button type="button" className="secondary" onClick={() => statusMutation.mutate({ id: route.id, status: 'Completed' })}>Tamamla</button> : null}
                  {route.route_status === 'Scheduled' || route.route_status === 'InProgress' ? <button type="button" className="danger" onClick={() => statusMutation.mutate({ id: route.id, status: 'Cancelled' })}>Iptal</button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!routes.data?.length ? <EmptyState message="Bugun atanmis rota yok" /> : null}
      </div>
    </>
  )
}
