import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Phone, Mail, Building2, User } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Table, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { Client, ClientType } from '../types'
import { formatDate } from '../lib/format'

const empty: Omit<Client, 'id' | 'createdAt'> = {
  name: '',
  type: 'فرد',
  nationalId: '',
  phone: '',
  email: '',
  address: '',
  notes: ''
}

function Clients(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(empty)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filtered = useMemo(
    () =>
      db.clients.filter(
        (c) =>
          c.name.includes(query) ||
          c.phone.includes(query) ||
          c.nationalId.includes(query) ||
          c.email.includes(query)
      ),
    [db.clients, query]
  )

  const caseCount = (id: string): number => db.cases.filter((c) => c.clientId === id).length

  const openNew = (): void => {
    setForm(empty)
    setEditId(null)
    setOpen(true)
  }

  const openEdit = (c: Client): void => {
    setForm({
      name: c.name,
      type: c.type,
      nationalId: c.nationalId,
      phone: c.phone,
      email: c.email,
      address: c.address,
      notes: c.notes
    })
    setEditId(c.id)
    setOpen(true)
  }

  const save = (): void => {
    if (!form.name.trim()) return
    if (editId) update('clients', editId, form)
    else add('clients', { ...form, createdAt: new Date().toISOString().slice(0, 10) })
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="الموكّلون"
        subtitle={`${db.clients.length} موكّل مسجّل`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            موكّل جديد
          </button>
        }
      />

      <div className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث بالاسم أو الهاتف أو الهوية..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا يوجد موكّلون مطابقون" />
      ) : (
        <Table
          head={
            <>
              <th className="th">الموكّل</th>
              <th className="th">النوع</th>
              <th className="th">رقم الهوية</th>
              <th className="th">التواصل</th>
              <th className="th">القضايا</th>
              <th className="th">تاريخ التسجيل</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {filtered.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="td">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                    {c.type === 'شركة' ? <Building2 className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>
                  <span className="font-semibold">{c.name}</span>
                </div>
              </td>
              <td className="td">
                <Badge color={c.type === 'شركة' ? 'purple' : 'blue'}>{c.type}</Badge>
              </td>
              <td className="td">{c.nationalId || '-'}</td>
              <td className="td">
                <div className="space-y-1 text-xs text-slate-500">
                  {c.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" /> {c.phone}
                    </div>
                  )}
                  {c.email && (
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" /> {c.email}
                    </div>
                  )}
                </div>
              </td>
              <td className="td">
                <Badge color="gray">{caseCount(c.id)} قضية</Badge>
              </td>
              <td className="td">{formatDate(c.createdAt)}</td>
              <td className="td">
                <div className="flex gap-1">
                  <button className="btn-ghost !p-2" onClick={() => openEdit(c)} aria-label="تعديل">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost !p-2 text-rose-500"
                    onClick={() => setDeleteId(c.id)}
                    aria-label="حذف"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل موكّل' : 'موكّل جديد'} size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="الاسم *">
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="النوع">
            <select
              className="input"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ClientType })}
            >
              <option value="فرد">فرد</option>
              <option value="شركة">شركة</option>
            </select>
          </Field>
          <Field label="رقم الهوية / السجل">
            <input className="input" value={form.nationalId} onChange={(e) => setForm({ ...form, nationalId: e.target.value })} />
          </Field>
          <Field label="الهاتف">
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="البريد الإلكتروني">
            <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="العنوان">
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="ملاحظات">
              <textarea
                className="input min-h-[80px]"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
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

      <ConfirmDialog
        open={!!deleteId}
        message="هل أنت متأكد من حذف هذا الموكّل؟ لا يمكن التراجع عن هذا الإجراء."
        onConfirm={() => {
          if (deleteId) remove('clients', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Clients
