import { ReactNode, useEffect } from 'react'
import { X, Search, Inbox } from 'lucide-react'
import clsx from 'clsx'

export function PageHeader({
  title,
  subtitle,
  action
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}): JSX.Element {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'بحث...'
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
}): JSX.Element {
  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        className="input pr-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = 'md'
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  size?: 'md' | 'lg'
}): JSX.Element | null {
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-sm">
      <div
        className={clsx(
          'card my-8 w-full p-6',
          size === 'lg' ? 'max-w-3xl' : 'max-w-xl'
        )}
      >
        <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h2>
          <button onClick={onClose} className="btn-ghost !p-2" aria-label="إغلاق">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({
  label,
  children
}: {
  label: string
  children: ReactNode
}): JSX.Element {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

export function EmptyState({ message }: { message: string }): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
      <Inbox className="h-12 w-12" />
      <p className="text-sm">{message}</p>
    </div>
  )
}

const badgeColors: Record<string, string> = {
  green: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  red: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  blue: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  gray: 'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300',
  purple: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300'
}

export function Badge({
  children,
  color = 'gray'
}: {
  children: ReactNode
  color?: keyof typeof badgeColors
}): JSX.Element {
  return <span className={clsx('badge', badgeColors[color])}>{children}</span>
}

export function ConfirmDialog({
  open,
  title = 'تأكيد الحذف',
  message,
  onConfirm,
  onCancel
}: {
  open: boolean
  title?: string
  message: string
  onConfirm: () => void
  onCancel: () => void
}): JSX.Element | null {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-sm p-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white">{title}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{message}</p>
        <div className="mt-6 flex justify-start gap-3">
          <button className="btn-danger" onClick={onConfirm}>
            حذف
          </button>
          <button className="btn-ghost" onClick={onCancel}>
            إلغاء
          </button>
        </div>
      </div>
    </div>
  )
}

export function Table({
  head,
  children
}: {
  head: ReactNode
  children: ReactNode
}): JSX.Element {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-slate-200 bg-slate-50/60 dark:border-slate-700 dark:bg-slate-800/40">
            <tr>{head}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{children}</tbody>
        </table>
      </div>
    </div>
  )
}

export function StatCard({
  title,
  value,
  icon,
  tone = 'brand',
  hint
}: {
  title: string
  value: string
  icon: ReactNode
  tone?: 'brand' | 'gold' | 'sky' | 'rose' | 'violet'
  hint?: string
}): JSX.Element {
  const tones: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300',
    gold: 'bg-gold-100 text-gold-600 dark:bg-gold-900/30 dark:text-gold-300',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-300',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300',
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-900/30 dark:text-violet-300'
  }
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={clsx('flex h-12 w-12 items-center justify-center rounded-xl', tones[tone])}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">{title}</p>
        <p className="text-xl font-bold text-slate-800 dark:text-white">{value}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
    </div>
  )
}
