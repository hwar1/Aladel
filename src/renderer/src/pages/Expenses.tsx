import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Table, Badge, EmptyState, ConfirmDialog, StatCard } from '../components/ui'
import { Expense } from '../types'
import { formatDate, formatCurrency, isThisMonth } from '../lib/format'

const categories = ['رسوم قضائية', 'إيجار', 'رواتب', 'اشتراكات', 'مواصلات', 'قرطاسية', 'صيانة', 'أخرى']

function emptyForm(): Omit<Expense, 'id'> {
  return {
    title: '',
    category: 'أخرى',
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    caseId: '',
    notes: ''
  }
}

function Expenses(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const caseTitle = (id: string): string => db.cases.find((c) => c.id === id)?.title ?? '-'

  const filtered = useMemo(
    () => db.expenses.filter((x) => x.title.includes(query) || x.category.includes(query)),
    [db.expenses, query]
  )

  const totals = useMemo(() => {
    const total = db.expenses.reduce((s, x) => s + x.amount, 0)
    const month = db.expenses.filter((x) => isThisMonth(x.date)).reduce((s, x) => s + x.amount, 0)
    return { total, month }
  }, [db.expenses])

  const openNew = (): void => {
    setForm(emptyForm())
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (x: Expense): void => {
    const { id: _id, ...rest } = x
    setForm(rest)
    setEditId(x.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.title.trim() || form.amount <= 0) return
    if (editId) update('expenses', editId, form)
    else add('expenses', form)
    setOpen(false)
  }

  return (
    <div>
      <PageHeader
        title="المصروفات"
        subtitle={`${db.expenses.length} مصروف`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            مصروف جديد
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard title="إجمالي المصروفات" value={formatCurrency(totals.total, db.settings.currency)} icon={<Wallet className="h-6 w-6" />} tone="rose" />
        <StatCard title="مصروفات هذا الشهر" value={formatCurrency(totals.month, db.settings.currency)} icon={<Wallet className="h-6 w-6" />} tone="gold" />
      </div>

      <div className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث عن مصروف..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا توجد مصروفات" />
      ) : (
        <Table
          head={
            <>
              <th className="th">البيان</th>
              <th className="th">التصنيف</th>
              <th className="th">المبلغ</th>
              <th className="th">التاريخ</th>
              <th className="th">القضية</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {filtered.map((x) => (
            <tr key={x.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="td font-semibold">{x.title}</td>
              <td className="td">
                <Badge color="amber">{x.category}</Badge>
              </td>
              <td className="td text-rose-500">{formatCurrency(x.amount, db.settings.currency)}</td>
              <td className="td">{formatDate(x.date)}</td>
              <td className="td">{x.caseId ? caseTitle(x.caseId) : '-'}</td>
              <td className="td">
                <div className="flex gap-1">
                  <button className="btn-ghost !p-2" onClick={() => openEdit(x)} aria-label="تعديل">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button className="btn-ghost !p-2 text-rose-500" onClick={() => setDeleteId(x.id)} aria-label="حذف">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل مصروف' : 'مصروف جديد'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="البيان *">
              <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
          </div>
          <Field label="التصنيف">
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="المبلغ *">
            <input type="number" className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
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
        message="هل أنت متأكد من حذف هذا المصروف؟"
        onConfirm={() => {
          if (deleteId) remove('expenses', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Expenses
