import type { RouteStatus } from '../types'

type Props = {
  active?: boolean
  status?: RouteStatus
}

export function StatusBadge({ active, status }: Props) {
  const isPositive = status ? status === 'Scheduled' || status === 'InProgress' || status === 'Completed' : active

  return <span className={`badge ${isPositive ? '' : 'badge-warn'}`}>{status || (active ? 'Aktif' : 'Pasif')}</span>
}
