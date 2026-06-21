import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Scale,
  Users,
  Gavel,
  Wallet,
  TrendingUp,
  AlertTriangle,
  CalendarClock
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'
import { useData } from '../data/store'
import { StatCard, Badge } from '../components/ui'
import { formatCurrency, formatDate, daysUntil, monthKey } from '../lib/format'
import { CaseStatus } from '../types'

const statusColor: Record<CaseStatus, 'green' | 'red' | 'amber' | 'blue' | 'gray'> = {
  جديدة: 'blue',
  'قيد النظر': 'amber',
  مؤجلة: 'red',
  'محكوم بها': 'green',
  مغلقة: 'gray'
}

const PIE_COLORS = ['#447d59', '#d4a247', '#0ea5e9', '#f43f5e', '#8b5cf6']

function Dashboard(): JSX.Element {
  const { db } = useData()
  const navigate = useNavigate()
  const cur = db.settings.currency

  const stats = useMemo(() => {
    const activeCases = db.cases.filter((c) => c.status !== 'مغلقة').length
    const upcomingHearings = db.hearings.filter(
      (h) => h.result === 'منتظرة' && daysUntil(h.date) >= 0
    ).length
    const totalRevenue = db.invoices.reduce((s, i) => s + i.paid, 0)
    const outstanding = db.invoices.reduce((s, i) => s + (i.amount - i.paid), 0)
    return { activeCases, upcomingHearings, totalRevenue, outstanding }
  }, [db])

  const revenueByMonth = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>()
    db.invoices.forEach((i) => {
      const k = monthKey(i.issueDate)
      const e = map.get(k) ?? { income: 0, expense: 0 }
      e.income += i.paid
      map.set(k, e)
    })
    db.expenses.forEach((x) => {
      const k = monthKey(x.date)
      const e = map.get(k) ?? { income: 0, expense: 0 }
      e.expense += x.amount
      map.set(k, e)
    })
    return [...map.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([m, v]) => ({ month: m, الإيرادات: v.income, المصروفات: v.expense }))
  }, [db])

  const casesByType = useMemo(() => {
    const map = new Map<string, number>()
    db.cases.forEach((c) => map.set(c.type, (map.get(c.type) ?? 0) + 1))
    return [...map.entries()].map(([name, value]) => ({ name, value }))
  }, [db.cases])

  const upcoming = useMemo(
    () =>
      db.hearings
        .filter((h) => daysUntil(h.date) >= 0 && h.result === 'منتظرة')
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5),
    [db.hearings]
  )

  const recentCases = useMemo(
    () => [...db.cases].sort((a, b) => b.openDate.localeCompare(a.openDate)).slice(0, 5),
    [db.cases]
  )

  const caseTitle = (id: string): string =>
    db.cases.find((c) => c.id === id)?.title ?? 'غير معروف'
  const clientName = (id: string): string =>
    db.clients.find((c) => c.id === id)?.name ?? 'غير معروف'

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          مرحباً بك في نظام العدل
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          نظرة عامة على أداء المكتب — {formatDate(new Date().toISOString())}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="القضايا النشطة"
          value={String(stats.activeCases)}
          icon={<Scale className="h-6 w-6" />}
          tone="brand"
          hint={`${db.cases.length} إجمالي القضايا`}
        />
        <StatCard
          title="الموكّلون"
          value={String(db.clients.length)}
          icon={<Users className="h-6 w-6" />}
          tone="sky"
        />
        <StatCard
          title="جلسات قادمة"
          value={String(stats.upcomingHearings)}
          icon={<Gavel className="h-6 w-6" />}
          tone="gold"
        />
        <StatCard
          title="مبالغ مستحقة"
          value={formatCurrency(stats.outstanding, cur)}
          icon={<Wallet className="h-6 w-6" />}
          tone="rose"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-brand-500" />
            <h2 className="font-bold text-slate-700 dark:text-slate-200">
              الإيرادات والمصروفات (آخر 6 أشهر)
            </h2>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} reversed />
              <YAxis tick={{ fontSize: 12 }} orientation="right" />
              <Tooltip
                formatter={(v: number) => formatCurrency(v, cur)}
                contentStyle={{ borderRadius: 12, direction: 'rtl' }}
              />
              <Legend />
              <Bar dataKey="الإيرادات" fill="#447d59" radius={[6, 6, 0, 0]} />
              <Bar dataKey="المصروفات" fill="#d4a247" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-bold text-slate-700 dark:text-slate-200">توزيع القضايا</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={casesByType}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >
                {casesByType.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, direction: 'rtl' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-gold-500" />
              <h2 className="font-bold text-slate-700 dark:text-slate-200">الجلسات القادمة</h2>
            </div>
            <button className="text-sm text-brand-600 hover:underline" onClick={() => navigate('/hearings')}>
              عرض الكل
            </button>
          </div>
          <div className="space-y-3">
            {upcoming.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">لا توجد جلسات قادمة</p>
            )}
            {upcoming.map((h) => {
              const d = daysUntil(h.date)
              return (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">
                      {caseTitle(h.caseId)}
                    </p>
                    <p className="text-xs text-slate-400">
                      {h.court} • {h.time}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-slate-600 dark:text-slate-300">{formatDate(h.date)}</p>
                    <Badge color={d <= 1 ? 'red' : d <= 3 ? 'amber' : 'green'}>
                      {d === 0 ? 'اليوم' : d === 1 ? 'غداً' : `بعد ${d} يوم`}
                    </Badge>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-brand-500" />
              <h2 className="font-bold text-slate-700 dark:text-slate-200">أحدث القضايا</h2>
            </div>
            <button className="text-sm text-brand-600 hover:underline" onClick={() => navigate('/cases')}>
              عرض الكل
            </button>
          </div>
          <div className="space-y-3">
            {recentCases.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800"
              >
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-200">{c.title}</p>
                  <p className="text-xs text-slate-400">
                    {clientName(c.clientId)} • رقم {c.caseNumber}
                  </p>
                </div>
                <Badge color={statusColor[c.status]}>{c.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {stats.outstanding > 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-200">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">
            يوجد مبالغ مستحقة بقيمة {formatCurrency(stats.outstanding, cur)} على الفواتير غير
            المسددة.
          </p>
        </div>
      )}
    </div>
  )
}

export default Dashboard
