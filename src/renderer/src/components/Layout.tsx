import { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import {
  LayoutDashboard,
  Users,
  Scale,
  Gavel,
  CalendarClock,
  ListTodo,
  FolderOpen,
  Receipt,
  Wallet,
  FileSignature,
  UserCog,
  BarChart3,
  Settings as SettingsIcon,
  LogOut,
  Moon,
  Sun
} from 'lucide-react'
import { useAuth } from '../data/auth'
import { useData } from '../data/store'

const nav = [
  { to: '/', label: 'لوحة المعلومات', icon: LayoutDashboard, end: true },
  { to: '/clients', label: 'الموكّلون', icon: Users },
  { to: '/cases', label: 'القضايا', icon: Scale },
  { to: '/hearings', label: 'الجلسات', icon: Gavel },
  { to: '/appointments', label: 'المواعيد', icon: CalendarClock },
  { to: '/tasks', label: 'المهام', icon: ListTodo },
  { to: '/documents', label: 'المستندات', icon: FolderOpen },
  { to: '/invoices', label: 'الفواتير', icon: Receipt },
  { to: '/expenses', label: 'المصروفات', icon: Wallet },
  { to: '/contracts', label: 'العقود', icon: FileSignature },
  { to: '/employees', label: 'الموظفون', icon: UserCog },
  { to: '/reports', label: 'التقارير', icon: BarChart3 },
  { to: '/settings', label: 'الإعدادات', icon: SettingsIcon }
]

function Logo(): JSX.Element {
  return (
    <div className="flex items-center gap-3 px-2">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 shadow-lg">
        <Scale className="h-6 w-6 text-white" />
      </div>
      <div>
        <p className="text-lg font-extrabold leading-tight text-white">العدل</p>
        <p className="text-[11px] text-brand-200">نظام إدارة المحاماة</p>
      </div>
    </div>
  )
}

function Sidebar(): JSX.Element {
  return (
    <aside className="flex w-64 flex-shrink-0 flex-col bg-gradient-to-b from-brand-800 to-brand-950 py-5">
      <div className="mb-6">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => clsx('nav-link', isActive && 'nav-link-active')}
          >
            <item.icon className="h-[18px] w-[18px]" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-4 px-5 text-[11px] text-brand-300/70">© 2025 نظام العدل</div>
    </aside>
  )
}

function Topbar(): JSX.Element {
  const { user, logout } = useAuth()
  const { db, updateSettings } = useData()
  const location = useLocation()
  const current = nav.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to) && n.to !== '/'))
  const isDark = db.settings.theme === 'dark'

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
      <div>
        <p className="text-sm text-slate-400">{db.settings.officeName}</p>
        <p className="font-semibold text-slate-700 dark:text-slate-200">
          {current?.label ?? 'لوحة المعلومات'}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <button
          className="btn-ghost !p-2.5"
          onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          aria-label="تبديل السمة"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <div className="flex items-center gap-3 border-r border-slate-200 pr-3 dark:border-slate-700">
          <div className="text-left">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user}</p>
            <p className="text-xs text-slate-400">مرحباً بك</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
            {user?.charAt(0) ?? 'م'}
          </div>
          <button className="btn-ghost !p-2.5" onClick={logout} aria-label="تسجيل الخروج">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  )
}

export function Layout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
