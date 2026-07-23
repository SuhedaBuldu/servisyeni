export function formValues(form: HTMLFormElement) {
  return Array.from(new FormData(form).entries()).reduce<Record<string, unknown>>((payload, [key, value]) => {
    if (value === '') {
      return payload
    }

    if (
      [
        'start_latitude',
        'start_longitude',
        'end_latitude',
        'end_longitude',
        'latitude',
        'longitude',
        'estimated_duration_minutes',
        'seat_capacity',
        'assigned_line_id',
        'current_driver_id',
        'line_id',
      ].includes(key)
    ) {
      payload[key] = Number(value)
      return payload
    }

    payload[key] = value
    return payload
  }, {})
}

export function todayString() {
  return new Date().toISOString().slice(0, 10)
}
