import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { createPassenger, deactivatePassenger, geocodeAddress, getLines, getPassengers, updatePassenger } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { StatusBadge } from '../components/StatusBadge'
import { StatusFilter, type StatusFilterValue } from '../components/StatusFilter'
import { formValues } from '../utils/forms'
import type { Passenger } from '../types'

export function PassengersPage() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const formRef = useRef<HTMLFormElement | null>(null)
  const [message, setMessage] = useState('')
  const [locationMessage, setLocationMessage] = useState('')
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all')
  const [editingPassenger, setEditingPassenger] = useState<Passenger | null>(null)
  const [page, setPage] = useState(1)
  const pageSize = 6
  const passengers = useQuery({ queryKey: ['passengers'], queryFn: () => getPassengers(token) })
  const lines = useQuery({ queryKey: ['lines'], queryFn: () => getLines(token) })
  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['passengers'] })
    await queryClient.invalidateQueries({ queryKey: ['reports'] })
  }
  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) => createPassenger(token, payload),
    onSuccess: async () => {
      await invalidate()
      setMessage('Personel kaydedildi')
      showToast('success', 'Personel basariyla kaydedildi')
    },
    onError: (error) => {
      setMessage(error.message)
      showToast('error', error.message)
    },
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) => updatePassenger(token, id, payload),
    onSuccess: async () => {
      await invalidate()
      setMessage('Personel guncellendi')
      showToast('success', 'Personel basariyla guncellendi')
      setEditingPassenger(null)
    },
    onError: (error) => {
      setMessage(error.message)
      showToast('error', error.message)
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: number) => deactivatePassenger(token, id),
    onSuccess: async () => {
      await invalidate()
      setMessage('Personel pasife alindi')
      showToast('success', 'Personel pasife alindi')
    },
    onError: (error) => {
      setMessage(error.message)
      showToast('error', error.message)
    },
  })
  function showToast(type: 'success' | 'error', text: string) {
    setToast({ type, text })
    window.setTimeout(() => setToast(null), 2600)
  }
  const togglePassengerStatus = (user: Passenger) => {
    if (!user.passenger_profile) {
      return
    }

    if (user.is_active) {
      deleteMutation.mutate(user.passenger_profile.id)
      return
    }

    updateMutation.mutate({
      id: user.passenger_profile.id,
      payload: { full_name: user.full_name, is_active: true },
    })
  }
  async function fillLocationFromAddress(form: HTMLFormElement) {
    const addressInput = form.elements.namedItem('home_address') as HTMLInputElement | null
    const latitudeInput = form.elements.namedItem('latitude') as HTMLInputElement | null
    const longitudeInput = form.elements.namedItem('longitude') as HTMLInputElement | null
    const address = addressInput?.value.trim()

    if (!address) {
      setLocationMessage('Once ev adresini yazmalisin')
      return false
    }

    if (latitudeInput?.value && longitudeInput?.value) {
      return true
    }

    setLocationMessage('Adres konuma cevriliyor...')

    try {
      const [result] = await geocodeAddress(token, `${address}, Istanbul, Turkiye`)

      if (!result) {
        setLocationMessage('Bu adres icin konum bulunamadi. Mahalle, cadde ve ilce seklinde daha genel yazmayi dene.')
        return false
      }

      if (latitudeInput && longitudeInput) {
        latitudeInput.value = formatCoordinate(result.latitude)
        longitudeInput.value = formatCoordinate(result.longitude)
      }

      setLocationMessage(`Konum bulundu: ${result.label}`)
      return true
    } catch (error) {
      setLocationMessage(error instanceof Error ? error.message : 'Konum bulunamadi')
      return false
    }
  }
  const geocodeMutation = useMutation({
    mutationFn: (address: string) => geocodeAddress(token, address),
    onSuccess: (results) => {
      const [result] = results
      const form = formRef.current

      if (!result || !form) {
        setLocationMessage('Bu adres icin konum bulunamadi. Mahalle, cadde ve ilce seklinde daha genel yazmayi dene.')
        return
      }

      const latitudeInput = form.elements.namedItem('latitude') as HTMLInputElement | null
      const longitudeInput = form.elements.namedItem('longitude') as HTMLInputElement | null

      if (latitudeInput && longitudeInput) {
        latitudeInput.value = formatCoordinate(result.latitude)
        longitudeInput.value = formatCoordinate(result.longitude)
      }

      setLocationMessage(`Konum bulundu: ${result.label}`)
    },
    onError: (error) => setLocationMessage(error.message),
  })
  const visiblePassengers = (passengers.data || []).filter((passenger) => {
    if (statusFilter === 'active') return passenger.is_active
    if (statusFilter === 'inactive') return !passenger.is_active
    return true
  })
  const pageCount = Math.max(1, Math.ceil(visiblePassengers.length / pageSize))
  const pagedPassengers = visiblePassengers.slice((page - 1) * pageSize, page * pageSize)
  const activeCount = (passengers.data || []).filter((passenger) => passenger.is_active).length
  const inactiveCount = (passengers.data || []).length - activeCount

  useEffect(() => {
    setPage(1)
  }, [statusFilter, passengers.data?.length])

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount)
    }
  }, [page, pageCount])

  return (
    <>
      <PageHeader eyebrow="Admin" title="Personel" />
      {toast ? <div className={`toast toast-${toast.type}`} role="status">{toast.text}</div> : null}
      <form
        ref={formRef}
        className="toolbar-form"
        onSubmit={async (event) => {
          event.preventDefault()
          const form = event.currentTarget
          setMessage('')

          const hasLocation = await fillLocationFromAddress(form)

          if (!hasLocation) {
            return
          }

          createMutation.mutate(formValues(form), {
            onSuccess: () => form.reset(),
          })
        }}
      >
        <input name="full_name" placeholder="Ad soyad" required />
        <input name="email" placeholder="E-posta" type="email" required />
        <input name="password" placeholder="Sifre" type="password" required />
        <input name="phone_number" placeholder="Telefon" />
        <input name="home_address" placeholder="Ev adresi" required />
        <button
          type="button"
          className="secondary"
          disabled={geocodeMutation.isPending}
          onClick={() => {
            const form = formRef.current
            const addressInput = form?.elements.namedItem('home_address') as HTMLInputElement | null
            const address = addressInput?.value.trim()

            setLocationMessage('')

            if (!address) {
              setLocationMessage('Once ev adresini yazmalisin')
              return
            }

            geocodeMutation.mutate(`${address}, Istanbul, Turkiye`)
          }}
        >
          {geocodeMutation.isPending ? 'Araniyor' : 'Konumu Bul'}
        </button>
        <input name="latitude" placeholder="Lat otomatik" type="number" step="any" inputMode="decimal" />
        <input name="longitude" placeholder="Lng otomatik" type="number" step="any" inputMode="decimal" />
        <select name="assigned_line_id" required>
          <option value="">Hat sec</option>
          {(lines.data || []).filter((line) => line.is_active).map((line) => <option key={line.id} value={line.id}>{line.line_name}</option>)}
        </select>
        <button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Kaydediliyor' : 'Personel Ekle'}
        </button>
      </form>
      {message ? <p className={createMutation.isError || updateMutation.isError || deleteMutation.isError ? 'error-text' : 'success-text'}>{message}</p> : null}
      {locationMessage ? <p className={geocodeMutation.isError ? 'error-text' : 'success-text'}>{locationMessage}</p> : null}
      {editingPassenger ? (
        <section className="panel">
          <h2>Personel Duzenle</h2>
          <form
            className="toolbar-form"
            onSubmit={(event) => {
              event.preventDefault()
              const payload = formValues(event.currentTarget)

              updateMutation.mutate({ id: editingPassenger.passenger_profile!.id, payload })
            }}
          >
            <input name="full_name" defaultValue={editingPassenger.full_name} placeholder="Ad soyad" required />
            <input name="email" defaultValue={editingPassenger.email} placeholder="E-posta" type="email" required />
            <input name="phone_number" defaultValue={editingPassenger.phone_number || ''} placeholder="Telefon" />
            <input name="home_address" defaultValue={editingPassenger.passenger_profile?.home_address || ''} placeholder="Ev adresi" required />
            <input
              name="latitude"
              defaultValue={editingPassenger.passenger_profile?.location.latitude ?? ''}
              placeholder="Lat"
              type="number"
              step="any"
              required
            />
            <input
              name="longitude"
              defaultValue={editingPassenger.passenger_profile?.location.longitude ?? ''}
              placeholder="Lng"
              type="number"
              step="any"
              required
            />
            <select name="assigned_line_id" defaultValue={editingPassenger.passenger_profile?.assigned_line?.id || ''} required>
              <option value="">Hat sec</option>
              {(lines.data || []).filter((line) => line.is_active).map((line) => <option key={line.id} value={line.id}>{line.line_name}</option>)}
            </select>
            <button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Kaydediliyor' : 'Guncelle'}
            </button>
            <button type="button" className="secondary" onClick={() => setEditingPassenger(null)}>
              Vazgec
            </button>
          </form>
        </section>
      ) : null}
      <StatusFilter value={statusFilter} onChange={setStatusFilter} />
      <p className="list-summary">Toplam {passengers.data?.length ?? 0} personel: {activeCount} aktif, {inactiveCount} pasif.</p>
      <div className="table-wrap table-wrap-scroll">
        <table>
          <thead>
            <tr>
              <th>Personel</th>
              <th>Adres</th>
              <th>Hat</th>
              <th>Durum</th>
              <th className="status-action-column">Durum Islemi</th>
              <th className="actions-column">Islem</th>
            </tr>
          </thead>
          <tbody>
            {pagedPassengers.map((user) => (
              <tr key={user.id}>
                <td>{user.full_name}</td>
                <td>{user.passenger_profile?.home_address || '-'}</td>
                <td>{user.passenger_profile?.assigned_line?.line_name || '-'}</td>
                <td><StatusBadge active={user.is_active} /></td>
                <td>
                  <button type="button" className={user.is_active ? 'danger compact-button' : 'secondary compact-button'} disabled={!user.passenger_profile} onClick={() => togglePassengerStatus(user)}>
                    {user.is_active ? 'Pasife Al' : 'Aktif Yap'}
                  </button>
                </td>
                <td className="icon-actions">
                  <button type="button" className="icon-button" title="Duzenle" aria-label={`${user.full_name} personelini duzenle`} disabled={!user.passenger_profile} onClick={() => setEditingPassenger(user)}>
                    <PencilIcon />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visiblePassengers.length ? <EmptyState message="Bu filtrede personel kaydi yok" /> : null}
      </div>
      <div className="pagination-bar">
        <button type="button" className="secondary" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
          Onceki
        </button>
        <span>Sayfa {page} / {pageCount}</span>
        <button type="button" className="secondary" disabled={page === pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}>
          Sonraki
        </button>
      </div>
    </>
  )
}

function formatCoordinate(value: number) {
  return value.toFixed(6)
}

function PencilIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  )
}
