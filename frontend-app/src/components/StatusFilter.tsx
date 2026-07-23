export type StatusFilterValue = 'all' | 'active' | 'inactive'

type StatusFilterProps = {
  value: StatusFilterValue
  onChange: (value: StatusFilterValue) => void
  activeLabel?: string
  inactiveLabel?: string
}

export function StatusFilter({
  value,
  onChange,
  activeLabel = 'Aktif',
  inactiveLabel = 'Pasif',
}: StatusFilterProps) {
  return (
    <div className="filter-bar" aria-label="Durum filtresi">
      <button type="button" className={value === 'all' ? 'selected' : 'secondary'} onClick={() => onChange('all')}>
        Tumu
      </button>
      <button type="button" className={value === 'active' ? 'selected' : 'secondary'} onClick={() => onChange('active')}>
        {activeLabel}
      </button>
      <button type="button" className={value === 'inactive' ? 'selected' : 'secondary'} onClick={() => onChange('inactive')}>
        {inactiveLabel}
      </button>
    </div>
  )
}
