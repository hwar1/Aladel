import { useState } from 'react'
import { Plus, Pencil, Trash2, ArrowLeftCircle, ArrowRightCircle, AlertCircle } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, Modal, Field, Badge, ConfirmDialog } from '../components/ui'
import { TaskItem, TaskStatus, TaskPriority } from '../types'
import { formatDate, daysUntil } from '../lib/format'

const statuses: TaskStatus[] = ['جديدة', 'قيد التنفيذ', 'منجزة']
const priorities: TaskPriority[] = ['منخفضة', 'متوسطة', 'عالية']
const priorityColor: Record<TaskPriority, 'gray' | 'amber' | 'red'> = {
  منخفضة: 'gray',
  متوسطة: 'amber',
  عالية: 'red'
}
const columnTone: Record<TaskStatus, string> = {
  جديدة: 'border-t-sky-400',
  'قيد التنفيذ': 'border-t-amber-400',
  منجزة: 'border-t-emerald-400'
}

function emptyForm(): Omit<TaskItem, 'id'> {
  return {
    title: '',
    caseId: '',
    assigneeId: '',
    dueDate: new Date().toISOString().slice(0, 10),
    priority: 'متوسطة',
    status: 'جديدة',
    notes: ''
  }
}

function Tasks(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const caseTitle = (id: string): string => db.cases.find((c) => c.id === id)?.title ?? ''
  const empName = (id: string): string => db.employees.find((e) => e.id === id)?.name ?? ''

  const openNew = (status?: TaskStatus): void => {
    setForm({ ...emptyForm(), status: status ?? 'جديدة' })
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (t: TaskItem): void => {
    const { id: _id, ...rest } = t
    setForm(rest)
    setEditId(t.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.title.trim()) return
    if (editId) update('tasks', editId, form)
    else add('tasks', form)
    setOpen(false)
  }
  const move = (t: TaskItem, dir: 1 | -1): void => {
    const idx = statuses.indexOf(t.status)
    const next = statuses[idx + dir]
    if (next) update('tasks', t.id, { status: next })
  }

  return (
    <div>
      <PageHeader
        title="المهام"
        subtitle={`${db.tasks.length} مهمة`}
        action={
          <button className="btn-primary" onClick={() => openNew()}>
            <Plus className="h-5 w-5" />
            مهمة جديدة
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {statuses.map((status) => {
          const items = db.tasks.filter((t) => t.status === status)
          return (
            <div key={status} className={`card border-t-4 p-4 ${columnTone[status]}`}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold text-slate-700 dark:text-slate-200">{status}</h2>
                <Badge color="gray">{items.length}</Badge>
              </div>
              <div className="space-y-3">
                {items.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-400">لا توجد مهام</p>
                )}
                {items.map((t) => {
                  const d = daysUntil(t.dueDate)
                  const overdue = d < 0 && t.status !== 'منجزة'
                  return (
                    <div
                      key={t.id}
                      className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-slate-700 dark:text-slate-200">{t.title}</p>
                        <Badge color={priorityColor[t.priority]}>{t.priority}</Badge>
                      </div>
                      {t.caseId && <p className="mt-1 text-xs text-slate-400">القضية: {caseTitle(t.caseId)}</p>}
                      {t.assigneeId && <p className="text-xs text-slate-400">المكلّف: {empName(t.assigneeId)}</p>}
                      <p
                        className={`mt-1 flex items-center gap-1 text-xs ${
                          overdue ? 'font-semibold text-rose-500' : 'text-slate-400'
                        }`}
                      >
                        {overdue && <AlertCircle className="h-3.5 w-3.5" />}
                        تاريخ الاستحقاق: {formatDate(t.dueDate)}
                      </p>
                      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                        <div className="flex gap-1">
                          <button
                            className="btn-ghost !p-1.5 disabled:opacity-30"
                            disabled={status === 'جديدة'}
                            onClick={() => move(t, -1)}
                            aria-label="رجوع"
                          >
                            <ArrowRightCircle className="h-4 w-4" />
                          </button>
                          <button
                            className="btn-ghost !p-1.5 disabled:opacity-30"
                            disabled={status === 'منجزة'}
                            onClick={() => move(t, 1)}
                            aria-label="تقدم"
                          >
                            <ArrowLeftCircle className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex gap-1">
                          <button className="btn-ghost !p-1.5" onClick={() => openEdit(t)} aria-label="تعديل">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button className="btn-ghost !p-1.5 text-rose-500" onClick={() => setDeleteId(t.id)} aria-label="حذف">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
                <button
                  className="w-full rounded-xl border border-dashed border-slate-200 py-2 text-xs text-slate-400 hover:border-brand-400 hover:text-brand-500 dark:border-slate-700"
                  onClick={() => openNew(status)}
                >
                  + إضافة مهمة
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل مهمة' : 'مهمة جديدة'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="عنوان المهمة *">
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
          </div>
          <Field label="القضية المرتبطة">
            <select className="input" value={form.caseId} onChange={(e) => setForm({ ...form, caseId: e.target.value })}>
              <option value="">بدون</option>
              {db.cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="المكلّف">
            <select className="input" value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
              <option value="">بدون</option>
              {db.employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="تاريخ الاستحقاق">
            <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </Field>
          <Field label="الأولوية">
            <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}>
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
          <Field label="الحالة">
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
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
        message="هل أنت متأكد من حذف هذه المهمة؟"
        onConfirm={() => {
          if (deleteId) remove('tasks', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Tasks
