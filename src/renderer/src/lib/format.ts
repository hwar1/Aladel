export function formatCurrency(value: number, currency = 'ر.س'): string {
  const formatted = new Intl.NumberFormat('ar-SA', {
    maximumFractionDigits: 0
  }).format(value || 0)
  return `${formatted} ${currency}`
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ar-SA').format(value || 0)
}

export function formatDate(iso: string): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(d)
}

export function formatDateShort(iso: string): string {
  if (!iso) return '-'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(d)
}

export function daysUntil(iso: string): number {
  if (!iso) return Infinity
  const d = new Date(iso)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  d.setHours(0, 0, 0, 0)
  return Math.round((d.getTime() - today.getTime()) / 86400000)
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

export function isThisMonth(iso: string): boolean {
  if (!iso) return false
  const d = new Date(iso)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}

export function monthKey(iso: string): string {
  return iso ? iso.slice(0, 7) : ''
}
