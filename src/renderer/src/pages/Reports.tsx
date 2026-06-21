import { useMemo } from 'react'
import { TrendingUp, TrendingDown, Scale, Briefcase } from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import { useData } from '../data/store'
import { PageHeader, StatCard } from '../components/ui'
import { formatCurrency, monthKey } from '../lib/format'

const COLORS = ['#447d59', '#d4a247', '#0ea5e9', '#f43f5e', '#8b5cf6', '#14b8a6']

function Reports(): JSX.Element {
  const { db } = useData()
  const cur = db.settings.currency

  const finance = useMemo(() => {
    const income = db.invoices.reduce((s, i) => s + i.paid, 0)
    const expense = db.expenses.reduce((s, x) => s + x.amount, 0)
    return { income, expense, net: income - expense }
  }, [db])

  const monthly = useMemo(() => {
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
      .map(([m, v]) => ({ month: m, الإيرادات: v.income, المصروفات: v.expense }))
  }, [db])

  const casesByStatus = useMemo(() => {
    const map = new Map<string, number>()
    db.cases.forEach((c) => map.set(c.status, (map.get(c.status) ?? 0) + 1))
    return [...map.entries()].map(([name, value]) => ({ name, value }))
  }, [db.cases])

  const expensesByCategory = useMemo(() => {
    const map = new Map<string, number>()
    db.expenses.forEach((x) => map.set(x.category, (map.get(x.category) ?? 0) + x.amount))
    return [...map.entries()].map(([name, value]) => ({ name, value }))
  }, [db.expenses])

  const lawyerLoad = useMemo(() => {
    const lawyers = db.employees.filter((e) => e.role.includes('محام') || e.role.includes('مستشار'))
    return lawyers.map((l) => ({
      name: l.name.replace(/^(الأستاذة?|\/)\s*/g, ''),
      القضايا: db.cases.filter((c) => c.lawyerId === l.id).length
    }))
  }, [db])

  return (
    <div>
      <PageHeader title="التقارير" subtitle="ملخص أداء المكتب المالي والإداري" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="إجمالي الإيرادات" value={formatCurrency(finance.income, cur)} icon={<TrendingUp className="h-6 w-6" />} tone="brand" />
        <StatCard title="إجمالي المصروفات" value={formatCurrency(finance.expense, cur)} icon={<TrendingDown className="h-6 w-6" />} tone="rose" />
        <StatCard title="صافي الربح" value={formatCurrency(finance.net, cur)} icon={<Briefcase className="h-6 w-6" />} tone={finance.net >= 0 ? 'sky' : 'rose'} />
        <StatCard title="إجمالي القضايا" value={String(db.cases.length)} icon={<Scale className="h-6 w-6" />} tone="gold" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-bold text-slate-700 dark:text-slate-200">الإيرادات مقابل المصروفات</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} reversed />
              <YAxis tick={{ fontSize: 12 }} orientation="right" />
              <Tooltip formatter={(v: number) => formatCurrency(v, cur)} contentStyle={{ borderRadius: 12, direction: 'rtl' }} />
              <Legend />
              <Bar dataKey="الإيرادات" fill="#447d59" radius={[6, 6, 0, 0]} />
              <Bar dataKey="المصروفات" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-bold text-slate-700 dark:text-slate-200">القضايا حسب الحالة</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={casesByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {casesByStatus.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, direction: 'rtl' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-bold text-slate-700 dark:text-slate-200">المصروفات حسب التصنيف</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={expensesByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                {expensesByCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCurrency(v, cur)} contentStyle={{ borderRadius: 12, direction: 'rtl' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-bold text-slate-700 dark:text-slate-200">توزيع القضايا على المحامين</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={lawyerLoad} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} orientation="top" allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} orientation="right" />
              <Tooltip contentStyle={{ borderRadius: 12, direction: 'rtl' }} />
              <Bar dataKey="القضايا" fill="#d4a247" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Reports
