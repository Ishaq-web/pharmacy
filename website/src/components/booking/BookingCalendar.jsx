import { useMemo, useState } from 'react'
import { todayISO } from '@/lib/utils'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function monthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export default function BookingCalendar({ value, blockedDates = [], onChange }) {
  const selected = value || todayISO()
  const initial = selected.split('-').map(Number)
  const [cursor, setCursor] = useState({ year: initial[0], month: initial[1] - 1 })

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1)
    const days = new Date(cursor.year, cursor.month + 1, 0).getDate()
    const blanks = first.getDay()
    return [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  }, [cursor])

  const shift = (delta) => {
    const next = new Date(cursor.year, cursor.month + delta, 1)
    setCursor({ year: next.getFullYear(), month: next.getMonth() })
  }

  return (
    <div className="border border-[#d3c8b8] bg-[#efe8dc] p-3">
      <div className="mb-3 flex items-center justify-between text-[12px] text-[#2d2824]">
        <button type="button" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
        <p className="font-display text-lg">{monthLabel(cursor.year, cursor.month)}</p>
        <button type="button" onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-[#7a7268]">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <span key={`blank-${i}`} />
          const iso = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const disabled = iso < todayISO() || blockedDates.includes(iso)
          const active = iso === selected
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onChange(iso)}
              className={`h-8 text-[11px] ${active ? 'bg-[#7c6344] text-white' : 'bg-white text-[#2d2824]'} disabled:cursor-not-allowed disabled:opacity-35`}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
