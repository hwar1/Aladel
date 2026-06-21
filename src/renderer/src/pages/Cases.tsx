import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Scale, Eye } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Table, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { LegalCase, CaseStatus, CasePriority } from '../types'
import { formatDate, formatCurrency } from '../lib/format'

const statuses: CaseStatus[] = ['جديدة', 'قيد النظر', 'مؤجلة', 'محكوم بها', 'مغلقة']
const priorities: CasePriority[] = ['عادية', 'مهمة', 'عاجلة']
const caseTypes = ['تجاري', 'عمالي', 'أحوال شخصية', 'جزائي', 'عقاري', 'إداري', 'استشارات', 'أخرى']

const statusColor: Record<CaseStatus, 'green' | 'red' | 'amber' | 'blue' | 'gray'> = {
  جديدة: 'blue',
  'قيد النظر': 'amber',
  مؤجلة: 'red',
  'محكوم بها': 'green',
  مغلقة: 'gray'
}
const priorityColor: Record<CasePriority, 'gray' | 'amber' | 'red'> = {
  عادية: 'gray',
  مهمة: 'amber',
  عاجلة: 'red'
}

function emptyForm(): Omit<LegalCase, 'id'> {
  return {
    caseNumber: '',
    title: '',
    type: 'تجاري',
    clientId: '',
    lawyerId: '',
    court: '',
    opponent: '',
    status: 'جديدة',
    priority: 'عادية',
    openDate: new Date().toISOString().slice(0, 10),
    description: '',
    fees: 0
  }
}

function Cases(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)

  const lawyers = db.employees.filter((e) => e.role.includes('محام') || e.role.includes('مستشار'))

  const filtered = useMemo(
    () =>
      db.cases.filter((c) => {
        const q =
          c.title.includes(query) ||
          c.caseNumber.includes(query) ||
          c.opponent.includes(query) ||
          c.court.includes(query)
        const s = !statusFilter || c.status === statusFilter
        return q && s
      }),
    [db.cases, query, statusFilter]
  )

  const clientName = (id: string): string => db.clients.find((c) => c.id === id)?.name ?? '-'
  const lawyerName = (id: string): string => db.employees.find((e) => e.id === id)?.name ?? '-'

  const openNew = (): void => {
    setForm(emptyForm())
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (c: LegalCase): void => {
    const { id: _id, ...rest } = c
    setForm(rest)
    setEditId(c.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.title.trim() || !form.clientId) return
    if (editId) update('cases', editId, form)
    else add('cases', form)
    setOpen(false)
  }

  const viewCase = viewId ? db.cases.find((c) => c.id === viewId) : null
  const viewHearings = viewId ? db.hearings.filter((h) => h.caseId === viewId) : []
  const viewDocs = viewId ? db.documents.filter((d) => d.caseId === viewId) : []

  return (
    <div>
      <PageHeader
        title="القضايا"
        subtitle={`${db.cases.length} قضية`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            قضية جديدة
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث برقم القضية أو العنوان..." />
        <select className="input max-w-[180px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">كل الحالات</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا توجد قضايا مطابقة" />
      ) : (
        <Table
          head={
            <>
              <th className="th">رقم القضية</th>
              <th className="th">العنوان</th>
              <th className="th">الموكّل</th>
              <th className="th">النوع</th>
              <th className="th">المحامي</th>
              <th className="th">الحالة</th>
              <th className="th">الأولوية</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {filtered.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="td font-mono text-xs">{c.caseNumber || '-'}</td>
              <td className="td font-semibold">{c.title}</td>
              <td className="td">{clientName(c.clientId)}</td>
              <td className="td">
                <Badge color="blue">{c.type}</Badge>
              </td>
              <td className="td">{lawyerName(c.lawyerId)}</td>
              <td className="td">
                <Badge color={statusColor[c.status]}>{c.status}</Badge>
              </td>
              <td className="td">
                <Badge color={priorityColor[c.priority]}>{c.priority}</Badge>
              </td>
              <td className="td">
                <div className="flex gap-1">
                  <button className="btn-ghost !p-2" onClick={() => setViewId(c.id)} aria-label="عرض">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button className="btn-ghost !p-2" onClick={() => openEdit(c)} aria-label="تعديل">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button className="btn-ghost !p-2 text-rose-500" onClick={() => setDeleteId(c.id)} aria-label="حذف">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل قضية' : 'قضية جديدة'} size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="عنوان القضية *">
            <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="رقم القضية">
            <input className="input" value={form.caseNumber} onChange={(e) => setForm({ ...form, caseNumber: e.target.value })} />
          </Field>
          <Field label="الموكّل *">
            <select className="input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">اختر الموكّل</option>
              {db.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="المحامي المسؤول">
            <select className="input" value={form.lawyerId} onChange={(e) => setForm({ ...form, lawyerId: e.target.value })}>
              <option value="">اختر المحامي</option>
              {lawyers.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="نوع القضية">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {caseTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="المحكمة">
            <input className="input" value={form.court} onChange={(e) => setForm({ ...form, court: e.target.value })} />
          </Field>
          <Field label="الخصم">
            <input className="input" value={form.opponent} onChange={(e) => setForm({ ...form, opponent: e.target.value })} />
          </Field>
          <Field label="الأتعاب">
            <input
              type="number"
              className="input"
              value={form.fees}
              onChange={(e) => setForm({ ...form, fees: Number(e.target.value) })}
            />
          </Field>
          <Field label="الحالة">
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CaseStatus })}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="الأولوية">
            <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as CasePriority })}>
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
          <Field label="تاريخ الفتح">
            <input type="date" className="input" value={form.openDate} onChange={(e) => setForm({ ...form, openDate: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="تفاصيل القضية">
              <textarea
                className="input min-h-[90px]"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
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

      <Modal open={!!viewCase} onClose={() => setViewId(null)} title="تفاصيل القضية" size="lg">
        {viewCase && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                <Scale className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">{viewCase.title}</h3>
                <p className="text-sm text-slate-400">رقم القضية: {viewCase.caseNumber || '-'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <Info label="الموكّل" value={clientName(viewCase.clientId)} />
              <Info label="المحامي" value={lawyerName(viewCase.lawyerId)} />
              <Info label="النوع" value={viewCase.type} />
              <Info label="المحكمة" value={viewCase.court || '-'} />
              <Info label="الخصم" value={viewCase.opponent || '-'} />
              <Info label="الأتعاب" value={formatCurrency(viewCase.fees, db.settings.currency)} />
              <Info label="الحالة" value={viewCase.status} />
              <Info label="الأولوية" value={viewCase.priority} />
              <Info label="تاريخ الفتح" value={formatDate(viewCase.openDate)} />
            </div>
            {viewCase.description && (
              <div>
                <p className="label">التفاصيل</p>
                <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {viewCase.description}
                </p>
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="label">الجلسات ({viewHearings.length})</p>
                <div className="space-y-2">
                  {viewHearings.length === 0 && <p className="text-sm text-slate-400">لا توجد جلسات</p>}
                  {viewHearings.map((h) => (
                    <div key={h.id} className="rounded-lg border border-slate-100 p-2 text-sm dark:border-slate-800">
                      {formatDate(h.date)} • {h.time} <Badge color="gray">{h.result}</Badge>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="label">المستندات ({viewDocs.length})</p>
                <div className="space-y-2">
                  {viewDocs.length === 0 && <p className="text-sm text-slate-400">لا توجد مستندات</p>}
                  {viewDocs.map((d) => (
                    <div key={d.id} className="rounded-lg border border-slate-100 p-2 text-sm dark:border-slate-800">
                      {d.name} <Badge color="blue">{d.type}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        message="هل أنت متأكد من حذف هذه القضية؟"
        onConfirm={() => {
          if (deleteId) remove('cases', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

function Info({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-semibold text-slate-700 dark:text-slate-200">{value}</p>
    </div>
  )
}

export default Cases
