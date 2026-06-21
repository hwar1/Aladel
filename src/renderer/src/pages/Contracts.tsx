import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, FileSignature } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Table, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { Contract, ContractStatus } from '../types'
import { formatDate, formatCurrency } from '../lib/format'

const statuses: ContractStatus[] = ['ساري', 'منتهي', 'مسودة']
const statusColor: Record<ContractStatus, 'green' | 'gray' | 'amber'> = {
  ساري: 'green',
  منتهي: 'gray',
  مسودة: 'amber'
}
const contractTypes = ['استشارات', 'تمثيل', 'خدمات', 'توكيل', 'أخرى']

function emptyForm(): Omit<Contract, 'id'> {
  const today = new Date().toISOString().slice(0, 10)
  return {
    title: '',
    clientId: '',
    type: 'خدمات',
    value: 0,
    startDate: today,
    endDate: today,
    status: 'مسودة',
    notes: ''
  }
}

function Contracts(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const clientName = (id: string): string => db.clients.find((c) => c.id === id)?.name ?? '-'

  const filtered = useMemo(
    () => db.contracts.filter((c) => c.title.includes(query) || clientName(c.clientId).includes(query)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.contracts, query]
  )

  const openNew = (): void => {
    setForm(emptyForm())
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (c: Contract): void => {
    const { id: _id, ...rest } = c
    setForm(rest)
    setEditId(c.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.title.trim() || !form.clientId) return
    if (editId) update('contracts', editId, form)
    else add('contracts', form)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="العقود"
        subtitle={`${db.contracts.length} عقد`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            عقد جديد
          </button>
        }
      />

      <div className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث عن عقد..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا توجد عقود" />
      ) : (
        <Table
          head={
            <>
              <th className="th">العقد</th>
              <th className="th">الموكّل</th>
              <th className="th">النوع</th>
              <th className="th">القيمة</th>
              <th className="th">البداية</th>
              <th className="th">النهاية</th>
              <th className="th">الحالة</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {filtered.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="td">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300">
                    <FileSignature className="h-4 w-4" />
                  </div>
                  <span className="font-semibold">{c.title}</span>
                </div>
              </td>
              <td className="td">{clientName(c.clientId)}</td>
              <td className="td">
                <Badge color="blue">{c.type}</Badge>
              </td>
              <td className="td">{formatCurrency(c.value, db.settings.currency)}</td>
              <td className="td">{formatDate(c.startDate)}</td>
              <td className="td">{formatDate(c.endDate)}</td>
              <td className="td">
                <Badge color={statusColor[c.status]}>{c.status}</Badge>
              </td>
              <td className="td">
                <div className="flex gap-1">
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

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل عقد' : 'عقد جديد'} size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="عنوان العقد *">
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
          </div>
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
          <Field label="النوع">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {contractTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="القيمة">
            <input type="number" className="input" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
          </Field>
          <Field label="الحالة">
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ContractStatus })}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="تاريخ البداية">
            <input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </Field>
          <Field label="تاريخ النهاية">
            <input type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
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
        message="هل أنت متأكد من حذف هذا العقد؟"
        onConfirm={() => {
          if (deleteId) remove('contracts', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Contracts
