import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value, currency = 'PKR') {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

export function parseLocalDate(value) {
  if (!value) return null
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = parseLocalDate(value) || new Date(value)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function todayISO() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function localDateISO(value) {
  if (!value) return ''
  const text = String(value)
  if (/^\d{4}-\d{2}-\d{2}$/.test(text.slice(0, 10)) && !text.includes('T')) return text.slice(0, 10)
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return text.slice(0, 10)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function addDays(date, days) {
  const next = typeof date === 'string' ? parseLocalDate(date) || new Date(date) : new Date(date)
  next.setDate(next.getDate() + Number(days || 0))
  const year = next.getFullYear()
  const month = String(next.getMonth() + 1).padStart(2, '0')
  const day = String(next.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function downloadCSV(filename, rows) {
  if (!rows.length) return
  const headers = Object.keys(rows[0])
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => `"${String(row[key] ?? '').replaceAll('"', '""')}"`)
        .join(','),
    ),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function stockStatus(medicine) {
  if (medicine.archived) return 'Archived'
  if (medicine.quantity <= 0) return 'Out of Stock'
  if (medicine.quantity <= medicine.minStock) return 'Low Stock'
  return 'In Stock'
}

export function expiryStatus(medicine) {
  const expiry = parseLocalDate(medicine.expiryDate)
  const today = parseLocalDate(todayISO())
  if (!expiry || !today) return 'Valid'
  const days = Math.round((expiry - today) / (1000 * 60 * 60 * 24))
  if (days < 0) return 'Expired'
  if (days <= 45) return 'Expiring Soon'
  return 'Valid'
}

export function nextDocumentNumber(prefix, records, key) {
  const max = records.reduce((highest, record) => {
    const digits = String(record?.[key] || '').replace(/\D/g, '')
    const value = Number(digits.slice(-6) || 0)
    return value > highest ? value : highest
  }, 0)
  return `${prefix}-${String(max + 1).padStart(6, '0')}`
}

export function saleCost(sale, medicines) {
  return (sale.items || []).reduce((sum, item) => {
    const cost = Number(item.cost ?? medicines.find((m) => m.id === item.medicineId)?.purchasePrice ?? 0)
    return sum + cost * Number(item.qty || 0)
  }, 0)
}
