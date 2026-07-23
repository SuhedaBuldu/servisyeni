import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createLine, deactivateLine, getLines, updateLine } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { StatusFilter, type StatusFilterValue } from '../components/StatusFilter'
import { formValues } from '../utils/forms'
import type { Line } from '../types'

export function LinesPage() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all')
  const lines = useQuery({ queryKey: ['lines'], queryFn: () => getLines(token) })
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['lines'] })
  const createMutation = useMutation({ mutationFn: (payload: Record<string, unknown>) => createLine(token, payload), onSuccess: invalidate })
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) => updateLine(token, id, payload),
    onSuccess: invalidate,
  })
  const deleteMutation = useMutation({ mutationFn: (id: number) => deactivateLine(token, id), onSuccess: invalidate })
  const visibleLines = (lines.data || []).filter((line) => {
    if (statusFilter === 'active') return line.is_active
    if (statusFilter === 'inactive') return !line.is_active
    return true
  })
  const activeCount = (lines.data || []).filter((line) => line.is_active).length
  const inactiveCount = (lines.data || []).length - activeCount

  return (
    <>
      <PageHeader eyebrow="Admin" title="Hatlar" />
      <form
        className="toolbar-form"
        onSubmit={(event) => {
          event.preventDefault()
          createMutation.mutate(formValues(event.currentTarget))
          event.currentTarget.reset()
        }}
      >
        <input name="line_name" placeholder="Hat adi" required />
        <input name="description" placeholder="Aciklama" />
        <input name="start_latitude" placeholder="Baslangic lat" type="number" step="any" required />
        <input name="start_longitude" placeholder="Baslangic lng" type="number" step="any" required />
        <input name="end_latitude" placeholder="Bitis lat" type="number" step="any" required />
        <input name="end_longitude" placeholder="Bitis lng" type="number" step="any" required />
        <input name="estimated_duration_minutes" placeholder="Sure dk" type="number" min="1" required />
        <button type="submit">Hat Ekle</button>
      </form>
      <StatusFilter value={statusFilter} onChange={setStatusFilter} />
      <p className="list-summary">Toplam {lines.data?.length ?? 0} hat: {activeCount} aktif, {inactiveCount} pasif.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Hat</th>
              <th>Sure</th>
              <th>Personel</th>
              <th>Durum</th>
              <th>Islem</th>
            </tr>
          </thead>
          <tbody>
            {visibleLines.map((line) => (
              <LineRow key={line.id} line={line} onUpdate={(payload) => updateMutation.mutate({ id: line.id, payload })} onDelete={() => deleteMutation.mutate(line.id)} />
            ))}
          </tbody>
        </table>
        {!visibleLines.length ? <EmptyState message="Bu filtrede hat kaydi yok" /> : null}
      </div>
    </>
  )
}

function LineRow({ line, onUpdate, onDelete }: { line: Line; onUpdate: (payload: Record<string, unknown>) => void; onDelete: () => void }) {
  return (
    <tr>
      <td>{line.line_name}</td>
      <td>{line.estimated_duration_minutes ? `${line.estimated_duration_minutes} dk` : '-'}</td>
      <td>{line.passenger_count ?? 0}</td>
      <td><StatusBadge active={line.is_active} /></td>
      <td className="actions">
        <button type="button" className="secondary" onClick={() => onUpdate({ line_name: line.line_name, is_active: true })}>Aktif Yap</button>
        <button type="button" className="danger" onClick={onDelete}>Pasife Al</button>
      </td>
    </tr>
  )
}
