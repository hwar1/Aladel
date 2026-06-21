import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, Modal, Field, Table, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { Hearing, HearingResult } from '../types'
import { formatDate, daysUntil } from '../lib/format'

const results: HearingResult[] = ['منتظرة', 'تم الحضور', 'مؤجلة', 'صدر حكم']
const resultColor: Record<HearingResult, 'amber' | 'green' | 'red' | 'blue'> = {
  منتظرة: 'amber',
  'تم الحضور': 'green',
  مؤجلة: 'red',
  'صدر حكم': 'blue'
}

function emptyForm(): Omit<Hearing, 'id'> {
  return {
    caseId: '',
    date: new Date().toISOString().slice(0, 10),
    time: '10:00',
    court: '',
    room: '',
    result: 'منتظرة',
    notes: ''
  }
}

function Hearings(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [tab, setTab] = useState<'upcoming' | 'past' | 'all'>('upcoming')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const caseTitle = (id: string): string => db.cases.find((c) => c.id === id)?.title ?? '-'

  const list = useMemo(() => {
    const sorted = [...db.hearings].sort((a, b) => a.date.localeCompare(b.date))
    if (tab === 'upcoming') return sorted.filter((h) => daysUntil(h.date) >= 0)
    if (tab === 'past') return sorted.filter((h) => daysUntil(h.date) < 0).reverse()
    return sorted
  }, [db.hearings, tab])

  const openNew = (): void => {
    setForm(emptyForm())
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (h: Hearing): void => {
    const { id: _id, ...rest } = h
    setForm(rest)
    setEditId(h.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.caseId) return
    if (editId) update('hearings', editId, form)
    else add('hearings', form)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="الجلسات"
        subtitle={`${db.hearings.length} جلسة مسجّلة`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            جلسة جديدة
          </button>
        }
      />

      <div className="mb-4 flex gap-2">
        {([
          ['upcoming', 'القادمة'],
          ['past', 'السابقة'],
          ['all', 'الكل']
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={tab === k ? 'btn-primary' : 'btn-ghost'}
          >
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState message="لا توجد جلسات" />
      ) : (
        <Table
          head={
            <>
              <th className="th">القضية</th>
              <th className="th">التاريخ</th>
              <th className="th">الوقت</th>
              <th className="th">المحكمة</th>
              <th className="th">القاعة</th>
              <th className="th">النتيجة</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {list.map((h) => {
            const d = daysUntil(h.date)
            return (
              <tr key={h.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                <td className="td font-semibold">{caseTitle(h.caseId)}</td>
                <td className="td">
                  {formatDate(h.date)}
                  {h.result === 'منتظرة' && d >= 0 && (
                    <span className="mr-2">
                      <Badge color={d <= 1 ? 'red' : d <= 3 ? 'amber' : 'green'}>
                        {d === 0 ? 'اليوم' : d === 1 ? 'غداً' : `بعد ${d} يوم`}
                      </Badge>
                    </span>
                  )}
                </td>
                <td className="td">{h.time}</td>
                <td className="td">{h.court}</td>
                <td className="td">{h.room || '-'}</td>
                <td className="td">
                  <Badge color={resultColor[h.result]}>{h.result}</Badge>
                </td>
                <td className="td">
                  <div className="flex gap-1">
                    <button className="btn-ghost !p-2" onClick={() => openEdit(h)} aria-label="تعديل">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button className="btn-ghost !p-2 text-rose-500" onClick={() => setDeleteId(h.id)} aria-label="حذف">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل جلسة' : 'جلسة جديدة'} size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="القضية *">
              <select className="input" value={form.caseId} onChange={(e) => setForm({ ...form, caseId: e.target.value })}>
                <option value="">اختر القضية</option>
                {db.cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.caseNumber})
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="التاريخ">
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="الوقت">
            <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </Field>
          <Field label="المحكمة">
            <input className="input" value={form.court} onChange={(e) => setForm({ ...form, court: e.target.value })} />
          </Field>
          <Field label="القاعة">
            <input className="input" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} />
          </Field>
          <Field label="النتيجة">
            <select className="input" value={form.result} onChange={(e) => setForm({ ...form, result: e.target.value as HearingResult })}>
              {results.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="ملاحظات">
              <textarea className="input min-h-[80px]" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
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
        message="هل أنت متأكد من حذف هذه الجلسة؟"
        onConfirm={() => {
          if (deleteId) remove('hearings', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Hearings
