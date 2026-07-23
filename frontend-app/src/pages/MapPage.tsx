import 'leaflet/dist/leaflet.css'
import { useQuery } from '@tanstack/react-query'
import L, { type LatLngBoundsExpression } from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import { getLines, getPassengers } from '../api/endpoints'
import { useAuth } from '../auth/AuthContext'
import { PageHeader } from '../components/PageHeader'
import type { Passenger, Point } from '../types'

export function MapPage() {
  const { token } = useAuth()
  const [selectedLineId, setSelectedLineId] = useState('')
  const passengers = useQuery({ queryKey: ['passengers'], queryFn: () => getPassengers(token) })
  const lines = useQuery({ queryKey: ['lines'], queryFn: () => getLines(token) })
  const selectedLine = (lines.data || []).find((line) => String(line.id) === selectedLineId)
  const markers = useMemo(() => {
    const locatedPassengers = (passengers.data || []).filter((passenger) => passenger.passenger_profile?.location)

    if (!selectedLineId) {
      return locatedPassengers
    }

    return locatedPassengers.filter((passenger) => String(passenger.passenger_profile?.assigned_line?.id) === selectedLineId)
  }, [passengers.data, selectedLineId])
  const orderedMarkers = useMemo(() => orderPassengersForLine(markers, selectedLine?.start_point || null), [markers, selectedLine])
  const routePoints = buildRoutePoints(orderedMarkers, selectedLine?.start_point || null, selectedLine?.end_point || null)
  const bounds = buildBounds(routePoints.length ? routePoints : markers.map((passenger) => passenger.passenger_profile!.location))
  const center = routePoints[0] || markers[0]?.passenger_profile?.location

  return (
    <>
      <PageHeader eyebrow="Admin" title="Harita" />
      <section className="toolbar-form">
        <select value={selectedLineId} onChange={(event) => setSelectedLineId(event.target.value)}>
          <option value="">Tum hatlar</option>
          {(lines.data || []).map((line) => (
            <option key={line.id} value={line.id}>
              {line.line_name}
            </option>
          ))}
        </select>
        <div className="map-legend">
          <span><i className="legend-dot legend-start" />Baslangic</span>
          <span><i className="legend-dot legend-passenger" />Personel</span>
          <span><i className="legend-dot legend-end" />Bitis</span>
        </div>
        <p className="list-summary">
          {selectedLine ? `${selectedLine.line_name}: ${markers.length} personel gosteriliyor.` : `${markers.length} konumlu personel gosteriliyor.`}
        </p>
      </section>
      <section className="map-panel">
        <MapContainer center={center ? [center.latitude, center.longitude] : [41.0082, 28.9784]} zoom={10} scrollWheelZoom className="leaflet-map">
          <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {bounds ? <FitMapToBounds bounds={bounds} /> : null}
          {selectedLine?.start_point ? (
            <Marker position={toLatLng(selectedLine.start_point)} icon={pointIcon('S', 'start')}>
              <Popup>
                <strong>{selectedLine.line_name}</strong>
                <br />
                Baslangic noktasi
              </Popup>
            </Marker>
          ) : null}
          {selectedLine?.end_point ? (
            <Marker position={toLatLng(selectedLine.end_point)} icon={pointIcon('F', 'end')}>
              <Popup>
                <strong>{selectedLine.line_name}</strong>
                <br />
                Bitis noktasi
              </Popup>
            </Marker>
          ) : null}
          {routePoints.length > 1 ? <Polyline positions={routePoints.map(toLatLng)} pathOptions={{ color: '#0f766e', weight: 4, opacity: 0.78 }} /> : null}
          {orderedMarkers.map((passenger, index) => {
            const location = passenger.passenger_profile!.location
            return (
              <Marker key={passenger.id} position={toLatLng(location)} icon={pointIcon(selectedLine ? String(index + 1) : 'P', 'passenger')}>
                <Popup>
                  <strong>{passenger.full_name}</strong>
                  <br />
                  {passenger.passenger_profile?.home_address}
                  <br />
                  {passenger.passenger_profile?.assigned_line?.line_name || 'Hatsiz'}
                  {selectedLine ? (
                    <>
                      <br />
                      Sira: {index + 1}
                    </>
                  ) : null}
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
      </section>
    </>
  )
}

function FitMapToBounds({ bounds }: { bounds: LatLngBoundsExpression }) {
  const map = useMap()

  useEffect(() => {
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 13 })
  }, [bounds, map])

  return null
}

function buildRoutePoints(passengers: Passenger[], startPoint: Point | null, endPoint: Point | null) {
  const passengerPoints = passengers.map((passenger) => passenger.passenger_profile!.location)

  return [startPoint, ...passengerPoints, endPoint].filter(Boolean) as Point[]
}

function buildBounds(points: Point[]) {
  if (!points.length) {
    return null
  }

  return points.map(toLatLng) as LatLngBoundsExpression
}

function orderPassengersForLine(passengers: Passenger[], startPoint: Point | null) {
  const remaining = passengers.map((passenger) => ({ passenger, location: passenger.passenger_profile!.location }))
  const ordered: Passenger[] = []
  let currentLocation = startPoint || remaining[0]?.location || null

  while (remaining.length) {
    let nearestIndex = 0
    let nearestDistance = Number.POSITIVE_INFINITY

    remaining.forEach((candidate, index) => {
      const distance = distanceInKm(currentLocation, candidate.location)

      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestIndex = index
      }
    })

    const [next] = remaining.splice(nearestIndex, 1)
    ordered.push(next.passenger)
    currentLocation = next.location
  }

  return ordered
}

function distanceInKm(from: Point | null, to: Point | null) {
  if (!from || !to) {
    return Number.POSITIVE_INFINITY
  }

  const radius = 6371
  const latDistance = toRadians(to.latitude - from.latitude)
  const lonDistance = toRadians(to.longitude - from.longitude)
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)
  const a =
    Math.sin(latDistance / 2) * Math.sin(latDistance / 2) +
    Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2) * Math.cos(lat1) * Math.cos(lat2)

  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function toRadians(value: number) {
  return (value * Math.PI) / 180
}

function toLatLng(point: Point): [number, number] {
  return [point.latitude, point.longitude]
}

function pointIcon(label: string, type: 'start' | 'passenger' | 'end') {
  return L.divIcon({
    className: '',
    html: `<span class="route-marker route-marker-${type}">${label}</span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}
