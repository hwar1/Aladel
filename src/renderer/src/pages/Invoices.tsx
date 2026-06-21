import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Receipt, Wallet, CheckCircle2 } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, SearchBar, Modal, Field, Table, Badge, EmptyState, ConfirmDialog, StatCard } from '../components/ui'
import { Invoice, InvoiceStatus } from '../types'
import { formatDate, formatCurrency, daysUntil } from '../lib/format'

const statusColor: Record<InvoiceStatus, 'green' | 'red' | 'amber' | 'gray'> = {
  مدفوعة: 'green',
  'مدفوعة جزئياً': 'amber',
  متأخرة: 'red',
  'غير مدفوعة': 'gray'
}

function computeStatus(amount: number, paid: number, dueDate: string): InvoiceStatus {
  if (paid >= amount && amount > 0) return 'مدفوعة'
  if (paid > 0) return 'مدفوعة جزئياً'
  if (dueDate && daysUntil(dueDate) < 0) return 'متأخرة'
  return 'غير مدفوعة'
}

function emptyForm(): Omit<Invoice, 'id' | 'status'> {
  const today = new Date().toISOString().slice(0, 10)
  return {
    number: '',
    clientId: '',
    caseId: '',
    issueDate: today,
    dueDate: today,
    amount: 0,
    paid: 0,
    description: ''
  }
}

function Invoices(): JSX.Element {
  const { db, add, update, remove } = useData()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm())
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const clientName = (id: string): string => db.clients.find((c) => c.id === id)?.name ?? '-'

  const filtered = useMemo(
    () =>
      db.invoices.filter(
        (i) => i.number.includes(query) || clientName(i.clientId).includes(query) || i.description.includes(query)
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [db.invoices, query]
  )

  const totals = useMemo(() => {
    const total = db.invoices.reduce((s, i) => s + i.amount, 0)
    const paid = db.invoices.reduce((s, i) => s + i.paid, 0)
    return { total, paid, outstanding: total - paid }
  }, [db.invoices])

  const openNew = (): void => {
    setForm({ ...emptyForm(), number: `INV-${new Date().getFullYear()}-${String(db.invoices.length + 1).padStart(3, '0')}` })
    setEditId(null)
    setOpen(true)
  }
  const openEdit = (i: Invoice): void => {
    setForm({
      number: i.number,
      clientId: i.clientId,
      caseId: i.caseId,
      issueDate: i.issueDate,
      dueDate: i.dueDate,
      amount: i.amount,
      paid: i.paid,
      description: i.description
    })
    setEditId(i.id)
    setOpen(true)
  }
  const save = (): void => {
    if (!form.clientId || form.amount <= 0) return
    const status = computeStatus(form.amount, form.paid, form.dueDate)
    if (editId) update('invoices', editId, { ...form, status })
    else add('invoices', { ...form, status })
    setOpen(false)
  }
  const markPaid = (i: Invoice): void => {
    update('invoices', i.id, { paid: i.amount, status: 'مدفوعة' })
  }

  return (
    <div>
      <PageHeader
        title="الفواتير"
        subtitle={`${db.invoices.length} فاتورة`}
        action={
          <button className="btn-primary" onClick={openNew}>
            <Plus className="h-5 w-5" />
            فاتورة جديدة
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="إجمالي الفواتير" value={formatCurrency(totals.total, db.settings.currency)} icon={<Receipt className="h-6 w-6" />} tone="brand" />
        <StatCard title="المحصّل" value={formatCurrency(totals.paid, db.settings.currency)} icon={<CheckCircle2 className="h-6 w-6" />} tone="sky" />
        <StatCard title="المستحق" value={formatCurrency(totals.outstanding, db.settings.currency)} icon={<Wallet className="h-6 w-6" />} tone="rose" />
      </div>

      <div className="mb-4">
        <SearchBar value={query} onChange={setQuery} placeholder="ابحث برقم الفاتورة أو الموكّل..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="لا توجد فواتير" />
      ) : (
        <Table
          head={
            <>
              <th className="th">رقم الفاتورة</th>
              <th className="th">الموكّل</th>
              <th className="th">المبلغ</th>
              <th className="th">المدفوع</th>
              <th className="th">المتبقي</th>
              <th className="th">الاستحقاق</th>
              <th className="th">الحالة</th>
              <th className="th">إجراءات</th>
            </>
          }
        >
          {filtered.map((i) => (
            <tr key={i.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
              <td className="td font-mono text-xs">{i.number}</td>
              <td className="td font-semibold">{clientName(i.clientId)}</td>
              <td className="td">{formatCurrency(i.amount, db.settings.currency)}</td>
              <td className="td text-emerald-600">{formatCurrency(i.paid, db.settings.currency)}</td>
              <td className="td text-rose-500">{formatCurrency(i.amount - i.paid, db.settings.currency)}</td>
              <td className="td">{formatDate(i.dueDate)}</td>
              <td className="td">
                <Badge color={statusColor[i.status]}>{i.status}</Badge>
              </td>
              <td className="td">
                <div className="flex gap-1">
                  {i.paid < i.amount && (
                    <button className="btn-ghost !p-2 text-emerald-600" onClick={() => markPaid(i)} aria-label="تحصيل كامل">
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  )}
                  <button className="btn-ghost !p-2" onClick={() => openEdit(i)} aria-label="تعديل">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button className="btn-ghost !p-2 text-rose-500" onClick={() => setDeleteId(i.id)} aria-label="حذف">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'تعديل فاتورة' : 'فاتورة جديدة'} size="lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="رقم الفاتورة">
            <input className="input" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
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
          <Field label="المبلغ *">
            <input type="number" className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
          </Field>
          <Field label="المدفوع">
            <input type="number" className="input" value={form.paid} onChange={(e) => setForm({ ...form, paid: Number(e.target.value) })} />
          </Field>
          <Field label="تاريخ الإصدار">
            <input type="date" className="input" value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
          </Field>
          <Field label="تاريخ الاستحقاق">
            <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="الوصف">
              <textarea className="input min-h-[70px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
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
        message="هل أنت متأكد من حذف هذه الفاتورة؟"
        onConfirm={() => {
          if (deleteId) remove('invoices', deleteId)
          setDeleteId(null)
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  )
}

export default Invoices
