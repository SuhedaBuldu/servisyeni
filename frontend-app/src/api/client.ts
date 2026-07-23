export type ApiEnvelope<T> = {
  message?: string
  data: T
}

export type UserRole = 'Admin' | 'Driver' | 'Passenger'

export type CurrentUser = {
  id: number
  email: string
  full_name: string
  phone_number: string | null
  role: UserRole
  is_active: boolean
}

export type LoginResponse = {
  token: string
  user: CurrentUser
}

export const TOKEN_KEY = 'servisRotaReactToken'
export const USER_KEY = 'servisRotaReactUser'
export const AUTH_EXPIRED_EVENT = 'servis-rota-auth-expired'
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...requestOptions } = options

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  const body = (await response.json().catch(() => ({}))) as Partial<ApiEnvelope<T>>

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }

    throw new Error(body.message || 'Istek basarisiz oldu')
  }

  return body.data as T
}
