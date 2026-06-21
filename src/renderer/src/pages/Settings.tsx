import { useState } from 'react'
import { Save, Download, Upload, RotateCcw, Database as DbIcon, Building2, Check } from 'lucide-react'
import { useData } from '../data/store'
import { PageHeader, Field, ConfirmDialog } from '../components/ui'

function Settings(): JSX.Element {
  const { db, updateSettings, backup, restore, resetData, dbLocation } = useData()
  const [form, setForm] = useState(db.settings)
  const [saved, setSaved] = useState(false)
  const [msg, setMsg] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)

  const saveInfo = (): void => {
    updateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const flash = (m: string): void => {
    setMsg(m)
    setTimeout(() => setMsg(''), 3000)
  }

  const doBackup = async (): Promise<void> => {
    const ok = await backup()
    flash(ok ? 'تم إنشاء النسخة الاحتياطية بنجاح' : 'تم إلغاء النسخ الاحتياطي')
  }
  const doRestore = async (): Promise<void> => {
    const ok = await restore()
    flash(ok ? 'تم استعادة البيانات بنجاح' : 'تعذّر استعادة البيانات')
  }

  return (
    <div>
      <PageHeader title="الإعدادات" subtitle="إدارة بيانات المكتب والنظام" />

      {msg && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
          <Check className="h-4 w-4" /> {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-brand-500" />
            <h2 className="font-bold text-slate-700 dark:text-slate-200">بيانات المكتب</h2>
          </div>
          <div className="space-y-4">
            <Field label="اسم المكتب">
              <input className="input" value={form.officeName} onChange={(e) => setForm({ ...form, officeName: e.target.value })} />
            </Field>
            <Field label="اسم المالك / المدير">
              <input className="input" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="الهاتف">
                <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              <Field label="البريد الإلكتروني">
                <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
            </div>
            <Field label="العنوان">
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="العملة">
                <input className="input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
              </Field>
              <Field label="السمة">
                <select
                  className="input"
                  value={form.theme}
                  onChange={(e) => setForm({ ...form, theme: e.target.value as 'light' | 'dark' })}
                >
                  <option value="light">فاتحة</option>
                  <option value="dark">داكنة</option>
                </select>
              </Field>
            </div>
            <button className="btn-primary" onClick={saveInfo}>
              {saved ? <Check className="h-5 w-5" /> : <Save className="h-5 w-5" />}
              {saved ? 'تم الحفظ' : 'حفظ البيانات'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <div className="mb-5 flex items-center gap-2">
              <DbIcon className="h-5 w-5 text-brand-500" />
              <h2 className="font-bold text-slate-700 dark:text-slate-200">إدارة البيانات</h2>
            </div>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
              يتم حفظ جميع البيانات محلياً على جهازك بشكل تلقائي. يمكنك إنشاء نسخة احتياطية أو
              استعادتها في أي وقت.
            </p>
            <div className="space-y-3">
              <button className="btn-soft w-full" onClick={doBackup}>
                <Download className="h-5 w-5" />
                إنشاء نسخة احتياطية
              </button>
              <button className="btn-soft w-full" onClick={doRestore}>
                <Upload className="h-5 w-5" />
                استعادة من نسخة احتياطية
              </button>
              <button className="btn-danger w-full" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-5 w-5" />
                إعادة تعيين البيانات للوضع الافتراضي
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <span className="font-semibold">موقع قاعدة البيانات:</span>
              <br />
              <span className="break-all">{dbLocation || '—'}</span>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-3 font-bold text-slate-700 dark:text-slate-200">عن النظام</h2>
            <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
              <p>
                <span className="font-semibold text-slate-600 dark:text-slate-300">العدل</span> —
                نظام إدارة مكاتب المحاماة
              </p>
              <p>الإصدار 1.0.0</p>
              <p>تطبيق سطح مكتب آمن — جميع البيانات محفوظة محلياً</p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="إعادة تعيين البيانات"
        message="سيتم حذف جميع البيانات الحالية واستبدالها بالبيانات الافتراضية. لا يمكن التراجع عن هذا الإجراء. ننصح بإنشاء نسخة احتياطية أولاً."
        onConfirm={() => {
          resetData()
          setConfirmReset(false)
          flash('تمت إعادة تعيين البيانات')
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  )
}

export default Settings
