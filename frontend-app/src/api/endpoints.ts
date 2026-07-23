import { apiRequest, type CurrentUser, type LoginResponse } from './client'
import type { DailyRoute, DailySummary, Driver, GeocodeResult, Line, Passenger, RouteStatus, Shuttle } from '../types'

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function me(token: string | null) {
  return apiRequest<CurrentUser>('/auth/me', { token })
}

export function getLines(token: string | null) {
  return apiRequest<Line[]>('/lines', { token })
}

export function createLine(token: string | null, payload: Record<string, unknown>) {
  return apiRequest<Line>('/lines', { method: 'POST', token, body: JSON.stringify(payload) })
}

export function updateLine(token: string | null, id: number, payload: Record<string, unknown>) {
  return apiRequest<Line>(`/lines/${id}`, { method: 'PATCH', token, body: JSON.stringify(payload) })
}

export function deactivateLine(token: string | null, id: number) {
  return apiRequest<Line>(`/lines/${id}`, { method: 'DELETE', token })
}

export function getPassengers(token: string | null) {
  return apiRequest<Passenger[]>('/users/passengers', { token })
}

export function createPassenger(token: string | null, payload: Record<string, unknown>) {
  return apiRequest<{ user_id: number; passenger_profile_id: number }>('/users/passengers', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  })
}

export function updatePassenger(token: string | null, profileId: number, payload: Record<string, unknown>) {
  return apiRequest<unknown>(`/users/passengers/${profileId}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  })
}

export function deactivatePassenger(token: string | null, profileId: number) {
  return apiRequest<unknown>(`/users/passengers/${profileId}`, { method: 'DELETE', token })
}

export function getDrivers(token: string | null) {
  return apiRequest<Driver[]>('/users/drivers', { token })
}

export function createDriver(token: string | null, payload: Record<string, unknown>) {
  return apiRequest<Driver>('/users/drivers', { method: 'POST', token, body: JSON.stringify(payload) })
}

export function updateDriver(token: string | null, id: number, payload: Record<string, unknown>) {
  return apiRequest<Driver>(`/users/drivers/${id}`, { method: 'PATCH', token, body: JSON.stringify(payload) })
}

export function deactivateDriver(token: string | null, id: number) {
  return apiRequest<Driver>(`/users/drivers/${id}`, { method: 'DELETE', token })
}

export function getShuttles(token: string | null) {
  return apiRequest<Shuttle[]>('/shuttles', { token })
}

export function createShuttle(token: string | null, payload: Record<string, unknown>) {
  return apiRequest<Shuttle>('/shuttles', { method: 'POST', token, body: JSON.stringify(payload) })
}

export function updateShuttle(token: string | null, id: number, payload: Record<string, unknown>) {
  return apiRequest<Shuttle>(`/shuttles/${id}`, { method: 'PATCH', token, body: JSON.stringify(payload) })
}

export function deactivateShuttle(token: string | null, id: number) {
  return apiRequest<Shuttle>(`/shuttles/${id}`, { method: 'DELETE', token })
}

export function getRoutes(token: string | null, date: string, lineId?: string) {
  const params = new URLSearchParams({ date })

  if (lineId) {
    params.set('line_id', lineId)
  }

  return apiRequest<DailyRoute[]>(`/routes?${params.toString()}`, { token })
}

export function generateRoutes(token: string | null, payload: Record<string, unknown>) {
  return apiRequest<{ route_date: string; created_count: number; routes: DailyRoute[] }>('/routes/generate', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  })
}

export function updateRouteStatus(token: string | null, id: number, route_status: RouteStatus) {
  return apiRequest<DailyRoute>(`/routes/${id}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ route_status }),
  })
}

export function getDriverRoutes(token: string | null, date: string) {
  return apiRequest<DailyRoute[]>(`/routes/driver/today?date=${date}`, { token })
}

export function updateDriverRouteStatus(token: string | null, id: number, route_status: RouteStatus) {
  return apiRequest<DailyRoute>(`/routes/driver/${id}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ route_status }),
  })
}

export function getDailySummary(token: string | null, date: string) {
  return apiRequest<DailySummary>(`/reports/daily-summary?date=${date}`, { token })
}

export function geocodeAddress(token: string | null, address: string) {
  const params = new URLSearchParams({ address })

  return apiRequest<GeocodeResult[]>(`/geocode?${params.toString()}`, { token }).catch(() => geocodeAddressInBrowser(address))
}

async function geocodeAddressInBrowser(address: string) {
  const queries = buildAddressQueries(address)
  const results: GeocodeResult[] = []

  for (const query of queries) {
    const queryResults = await geocodeSingleQuery(query)

    results.push(...queryResults)

    if (queryResults.length) {
      break
    }
  }

  return uniqueGeocodeResults(results)
}

function buildAddressQueries(address: string) {
  const cleaned = address
    .replace(/\s+/g, ' ')
    .replace(/\b(no|no\.|numara|daire|kat)\s*:?\s*\d+[a-zA-Z]?/gi, '')
    .replace(/\s+,/g, ',')
    .trim()
  const withoutDoorNumbers = cleaned
    .replace(/\b\d+\/?\d*[a-zA-Z]?\b/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .trim()

  return [...new Set([
    address,
    `${address}, Istanbul, Turkiye`,
    `${address}, İstanbul, Türkiye`,
    cleaned,
    `${cleaned}, Istanbul, Turkiye`,
    withoutDoorNumbers,
    `${withoutDoorNumbers}, Istanbul, Turkiye`,
  ].filter(Boolean))]
}

async function geocodeSingleQuery(address: string) {
  const params = new URLSearchParams({
    q: address,
    format: 'jsonv2',
    limit: '5',
    addressdetails: '1',
    countrycodes: 'tr',
    'accept-language': 'tr',
    viewbox: '28.45,41.35,29.65,40.75',
    bounded: '0',
  })
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Adres servisine ulasilamadi')
  }

  const results = await response.json() as Array<{ display_name: string; lat: string; lon: string; type: string; importance: number }>

  return results.map((result) => ({
    label: result.display_name,
    latitude: Number(result.lat),
    longitude: Number(result.lon),
    type: result.type,
    importance: result.importance,
  }))
}

function uniqueGeocodeResults(results: GeocodeResult[]) {
  const seen = new Set<string>()

  return results.filter((result) => {
    const key = `${result.latitude}:${result.longitude}`

    if (seen.has(key)) {
      return false
    }

    seen.add(key)
    return true
  })
}
