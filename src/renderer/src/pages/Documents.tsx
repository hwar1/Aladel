import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, FileText } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Table, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { DocItem } from '../types'
import { formatDate } from '../lib/format'

const docTypes = ['عقد', 'صحيفة دعوى', 'وكالة', 'مذكرة', 'حكم', 'مستند', 'فاتورة', 'أخرى']

function emptyForm(): Omit<DocItem, 'id'> {
  return {
    name: '',
    type: 'مستند',
    caseId: '',
    clientId: '',
    date: new Date().toISOString().slice(0, 10),
    notes: ''
  }
}

function Documents(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const caseTitle = (id: string): string => db.cases.find((c) => c.id === id)?.title ?? '-'
  const clientName = (id: string): string => db.clients.find((c) => c.id === id)?.name ?? '-'

  const filtered = useMemo(
    () => db.documents.filter((d) => d.name.includes(query) || d.type.includes(query)),
    [db.documents, query]
  )

  const openNew = (): void => {
    setForm(emptyForm())
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (d: DocItem): void => {
    const { id: _id, ...rest } = d
    setForm(rest)
    setEditId(d.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.name.trim()) return
    if (editId) update('documents', editId, form)
    else add('documents', form)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="المستندات"
        subtitle={`${db.documents.length} مستند`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            مستند جديد
          </button>
        }
      />

      <div className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث عن مستند..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا توجد مستندات" />
      ) : (
        <Table
          head={
            <>
              <th className="th">المستند</th>
              <th className="th">النوع</th>
              <th className="th">القضية</th>
              <th className="th">الموكّل</th>
              <th className="th">التاريخ</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {filtered.map((d) => (
            <tr key={d.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="td">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300">
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="font-semibold">{d.name}</span>
                </div>
              </td>
              <td className="td">
                <Badge color="blue">{d.type}</Badge>
              </td>
              <td className="td">{d.caseId ? caseTitle(d.caseId) : '-'}</td>
              <td className="td">{d.clientId ? clientName(d.clientId) : '-'}</td>
              <td className="td">{formatDate(d.date)}</td>
              <td className="td">
                <div className="flex gap-1">
                  <button className="btn-ghost !p-2" onClick={() => openEdit(d)} aria-label="تعديل">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button className="btn-ghost !p-2 text-rose-500" onClick={() => setDeleteId(d.id)} aria-label="حذف">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل مستند' : 'مستند جديد'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="اسم المستند *">
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
          </div>
          <Field label="النوع">
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {docTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label="التاريخ">
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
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
          <Field label="الموكّل المرتبط">
            <select className="input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">بدون</option>
              {db.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
        message="هل أنت متأكد من حذف هذا المستند؟"
        onConfirm={() => {
          if (deleteId) remove('documents', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Documents
