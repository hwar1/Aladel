import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, ChevronRight, ChevronLeft, MapPin } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, Modal, Field, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { Appointment, AppointmentType } from '../types'
import { formatDate } from '../lib/format'

const types: AppointmentType[] = ['اجتماع', 'استشارة', 'مكالمة', 'أخرى']
const typeColor: Record<AppointmentType, 'brand' | 'gold' | 'sky' | 'gray'> = {
  اجتماع: 'brand',
  استشارة: 'gold',
  مكالمة: 'sky',
  أخرى: 'gray'
}
const dayBg: Record<AppointmentType, string> = {
  اجتماع: 'bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200',
  استشارة: 'bg-gold-100 text-gold-700 dark:bg-gold-900/40 dark:text-gold-200',
  مكالمة: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200',
  أخرى: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200'
}

const weekDays = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
const monthsAr = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر'
]

function emptyForm(): Omit<Appointment, 'id'> {
  return {
    title: '',
    type: 'اجتماع',
    clientId: '',
    date: new Date().toISOString().slice(0, 10),
    time: '12:00',
    location: '',
    notes: ''
  }
}

function Appointments(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [cursor, setCursor] = useState(() => new Date())
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const clientName = (id: string): string => db.clients.find((c) => c.id === id)?.name ?? ''

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const byDate = useMemo(() => {
    const map = new Map<string, Appointment[]>()
    db.appointments.forEach((a) => {
      const arr = map.get(a.date) ?? []
      arr.push(a)
      map.set(a.date, arr)
    })
    return map
  }, [db.appointments])

  const cells: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const dateStr = (d: number): string =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const todayStr = new Date().toISOString().slice(0, 10)

  const upcoming = useMemo(
    () =>
      [...db.appointments]
        .filter((a) => a.date >= todayStr)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 8),
    [db.appointments, todayStr]
  )

  const openNew = (date?: string): void => {
    setForm({ ...emptyForm(), date: date ?? emptyForm().date })
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (a: Appointment): void => {
    const { id: _id, ...rest } = a
    setForm(rest)
    setEditId(a.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.title.trim()) return
    if (editId) update('appointments', editId, form)
    else add('appointments', form)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="المواعيد"
        subtitle="التقويم الشهري للمواعيد والاجتماعات"
        action={
          <button className="btn-primary" onClick={() => openNew()}>
            <Plus className="h-5 w-5" />
            موعد جديد
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-700 dark:text-slate-200">
              {monthsAr[month]} {year}
            </h2>
            <div className="flex gap-1">
              <button className="btn-ghost !p-2" onClick={() => setCursor(new Date(year, month - 1, 1))}>
                <ChevronRight className="h-5 w-5" />
              </button>
              <button className="btn-soft !px-3 !py-1.5 text-xs" onClick={() => setCursor(new Date())}>
                اليوم
              </button>
              <button className="btn-ghost !p-2" onClick={() => setCursor(new Date(year, month + 1, 1))}>
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {weekDays.map((w) => (
              <div key={w} className="py-2 text-xs font-semibold text-slate-400">
                {w}
              </div>
            ))}
            {cells.map((d, i) => {
              if (d === null) return <div key={`e${i}`} />
              const ds = dateStr(d)
              const items = byDate.get(ds) ?? []
              const isToday = ds === todayStr
              return (
                <div
                  key={ds}
                  onClick={() => openNew(ds)}
                  className={`min-h-[78px] cursor-pointer rounded-lg border p-1.5 text-right transition hover:border-brand-400 ${
                    isToday
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30'
                      : 'border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <span
                    className={`text-xs font-semibold ${isToday ? 'text-brand-600' : 'text-slate-500'}`}
                  >
                    {d}
                  </span>
                  <div className="mt-1 space-y-1">
                    {items.slice(0, 2).map((a) => (
                      <div
                        key={a.id}
                        onClick={(e) => {
                          e.stopPropagation()
                          openEdit(a)
                        }}
                        className={`truncate rounded px-1 py-0.5 text-[10px] ${dayBg[a.type]}`}
                      >
                        {a.time} {a.title}
                      </div>
                    ))}
                    {items.length > 2 && (
                      <div className="text-[10px] text-slate-400">+{items.length - 2} المزيد</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-lg font-bold text-slate-700 dark:text-slate-200">مواعيد قادمة</h2>
          <div className="space-y-3">
            {upcoming.length === 0 && <EmptyState message="لا توجد مواعيد قادمة" />}
            {upcoming.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">{a.title}</p>
                    <p className="text-xs text-slate-400">
                      {formatDate(a.date)} • {a.time}
                    </p>
                  </div>
                  <Badge color={typeColor[a.type]}>{a.type}</Badge>
                </div>
                {a.clientId && <p className="mt-1 text-xs text-slate-500">الموكّل: {clientName(a.clientId)}</p>}
                {a.location && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {a.location}
                  </p>
                )}
                <div className="mt-2 flex gap-1">
                  <button className="btn-ghost !p-1.5 !text-xs" onClick={() => openEdit(a)}>
                    <Pencil className="h-3.5 w-3.5" /> تعديل
                  </button>
                  <button className="btn-ghost !p-1.5 !text-xs text-rose-500" onClick={() => setDeleteId(a.id)}>
                    <Trash2 className="h-3.5 w-3.5" /> حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل موعد' : 'موعد جديد'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="العنوان *">
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
          </div>
          <Field label="النوع">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AppointmentType })}>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="الموكّل">
            <select className="input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">بدون</option>
              {db.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="التاريخ">
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="الوقت">
            <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="المكان">
              <input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="ملاحظات">
              <textarea className="input min-h-[70px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
          </div>
        </div>
        <div className="mt-6 flex justify-start gap-3">
          <button className="btn-primary" onClick={save}>
            حفظ
          </button>
          <button className="btn-ghost" onClick={() => setOpen(false)}>
            إلغاء
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        message="هل أنت متأكد من حذف هذا الموعد؟"
        onConfirm={() => {
          if (deleteId) remove('appointments', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Appointments
