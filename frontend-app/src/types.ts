import type { CurrentUser } from './api/client'

export type Point = {
  latitude: number
  longitude: number
}

export type GeocodeResult = Point & {
  label: string
  type: string
  importance: number
}

export type Line = {
  id: number
  line_name: string
  description: string | null
  start_point: Point | null
  end_point: Point | null
  estimated_duration_minutes: number | null
  is_active: boolean
  passenger_count?: number
}

export type Passenger = CurrentUser & {
  passenger_profile: {
    id: number
    home_address: string
    pickup_notes: string | null
    location: Point
    assigned_line: Pick<Line, 'id' | 'line_name'> | null
  } | null
}

export type Driver = CurrentUser

export type Shuttle = {
  id: number
  license_plate: string
  seat_capacity: number
  vehicle_model: string | null
  current_passenger_count: number
  is_operational: boolean
  Driver: Pick<Driver, 'id' | 'full_name' | 'email' | 'phone_number'> | null
  Line: Pick<Line, 'id' | 'line_name'> | null
}

export type RouteStatus = 'Scheduled' | 'InProgress' | 'Completed' | 'Cancelled'

export type DailyRoute = {
  id: number
  route_date: string
  sequence_number: number
  route_status: RouteStatus
  passenger: {
    passenger_profile_id: number
    full_name: string
    phone_number: string | null
    home_address: string
    location: Point
    line: Pick<Line, 'id' | 'line_name'> | null
  } | null
  shuttle: {
    id: number
    license_plate: string
    seat_capacity: number
    driver: Pick<Driver, 'id' | 'full_name' | 'phone_number'> | null
  } | null
}

export type DailySummary = {
  date: string
  totals: {
    total_routes: number
    scheduled: number
    in_progress: number
    completed: number
    cancelled: number
  }
  by_line: ReportGroup[]
  by_driver: ReportGroup[]
}

export type ReportGroup = {
  id: number | string
  name: string
  total_routes: number
  scheduled: number
  in_progress: number
  completed: number
  cancelled: number
}
