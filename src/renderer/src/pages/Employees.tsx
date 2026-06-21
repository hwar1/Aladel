import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Phone, Mail, Scale } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Badge, EmptyState, ConfirmDialog } from '../components/ui'
import { Employee, EmployeeRole } from '../types'
import { formatDate, formatCurrency } from '../lib/format'

const roles: EmployeeRole[] = ['محامٍ', 'محامٍ متدرب', 'مستشار قانوني', 'سكرتارية', 'محاسب', 'إداري']
const roleColor: Record<string, 'brand' | 'gold' | 'sky' | 'gray' | 'purple'> = {
  محامٍ: 'brand',
  'محامٍ متدرب': 'sky',
  'مستشار قانوني': 'purple',
  سكرتارية: 'gold',
  محاسب: 'gold',
  إداري: 'gray'
}

function emptyForm(): Omit<Employee, 'id'> {
  return {
    name: '',
    role: 'محامٍ',
    phone: '',
    email: '',
    specialty: '',
    salary: 0,
    hireDate: new Date().toISOString().slice(0, 10),
    active: true
  }
}

function Employees(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const filtered = useMemo(
    () => db.employees.filter((e) => e.name.includes(query) || e.role.includes(query) || e.specialty.includes(query)),
    [db.employees, query]
  )

  const caseCount = (id: string): number => db.cases.filter((c) => c.lawyerId === id).length

  const openNew = (): void => {
    setForm(emptyForm())
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (e: Employee): void => {
    const { id: _id, ...rest } = e
    setForm(rest)
    setEditId(e.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.name.trim()) return
    if (editId) update('employees', editId, form)
    else add('employees', form)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="الموظفون"
        subtitle={`${db.employees.length} موظف`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            موظف جديد
          </button>
        }
      />

      <div className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث عن موظف..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا يوجد موظفون" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((e) => (
            <div key={e.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-lg font-bold text-white">
                    {e.name.replace(/^(الأستاذة?|\/)\s*/g, '').charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 dark:text-white">{e.name}</p>
                    <Badge color={roleColor[e.role] ?? 'gray'}>{e.role}</Badge>
                  </div>
                </div>
                {!e.active && <Badge color="red">غير نشط</Badge>}
              </div>
              <div className="mt-4 space-y-2 text-sm text-slate-500">
                {e.specialty && (
                  <p className="flex items-center gap-2">
                    <Scale className="h-4 w-4" /> {e.specialty}
                  </p>
                )}
                {e.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4" /> {e.phone}
                  </p>
                )}
                {e.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4" /> {e.email}
                  </p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400 dark:border-slate-800">
                <span>تاريخ التعيين: {formatDate(e.hireDate)}</span>
                <span>{caseCount(e.id)} قضية</span>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="btn-soft flex-1 !py-2 !text-xs" onClick={() => openEdit(e)}>
                  <Pencil className="h-3.5 w-3.5" /> تعديل
                </button>
                <button className="btn-danger !py-2 !text-xs" onClick={() => setDeleteId(e.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل موظف' : 'موظف جديد'} size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="الاسم *">
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="المسمى الوظيفي">
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as EmployeeRole })}>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
          <Field label="التخصص">
            <input className="input" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
          </Field>
          <Field label="الهاتف">
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="البريد الإلكتروني">
            <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="الراتب">
            <input type="number" className="input" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} />
          </Field>
          <Field label="تاريخ التعيين">
            <input type="date" className="input" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} />
          </Field>
          <Field label="الحالة">
            <select className="input" value={form.active ? '1' : '0'} onChange={(e) => setForm({ ...form, active: e.target.value === '1' })}>
              <option value="1">نشط</option>
              <option value="0">غير نشط</option>
            </select>
          </Field>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          الراتب الحالي: {formatCurrency(form.salary, db.settings.currency)}
        </p>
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
        message="هل أنت متأكد من حذف هذا الموظف؟"
        onConfirm={() => {
          if (deleteId) remove('employees', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Employees
