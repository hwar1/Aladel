import { useState } from 'react'
import { Scale, LogIn, ShieldCheck } from 'lucide-react'
import { useAuth } from '../data/auth'
import { useData } from '../data/store'

function Login(): JSX.Element {
  const { login } = useAuth()
  const { db } = useData()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin')
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (!login(username, password)) {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة')
    }
  }

  return (
    <div className="flex h-screen">
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-12 text-white lg:flex">
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-brand-400/10 blur-3xl" />
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 shadow-lg">
            <Scale className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-2xl font-extrabold">العدل</p>
            <p className="text-sm text-brand-200">نظام إدارة مكاتب المحاماة</p>
          </div>
        </div>
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-snug">
            إدارة متكاملة لمكتب
            <br />
            المحاماة الخاص بك
          </h2>
          <p className="mt-4 max-w-md text-brand-200">
            القضايا، الموكّلون، الجلسات، المالية، والتقارير — كل ما تحتاجه لإدارة مكتبك في نظام واحد
            عصري وآمن.
          </p>
          <div className="mt-8 flex items-center gap-2 text-sm text-brand-200">
            <ShieldCheck className="h-5 w-5 text-gold-400" />
            بياناتك محفوظة محلياً على جهازك
          </div>
        </div>
        <p className="relative text-xs text-brand-300/70">© 2025 نظام العدل — جميع الحقوق محفوظة</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 p-8 dark:bg-slate-950">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600">
              <Scale className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white">العدل</h1>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">تسجيل الدخول</h2>
          <p className="mt-1 mb-6 text-sm text-slate-500">أدخل بياناتك للوصول إلى لوحة التحكم</p>

          <div className="space-y-4">
            <div>
              <label className="label">اسم المستخدم</label>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoFocus
              />
            </div>
            <div>
              <label className="label">كلمة المرور</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-900/30 dark:text-rose-300">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary mt-6 w-full">
            <LogIn className="h-5 w-5" />
            دخول
          </button>

          <p className="mt-6 text-center text-xs text-slate-400">
            بيانات الدخول الافتراضية: {db.users[0]?.username} / admin
          </p>
        </form>
      </div>
    </div>
  )
}

export default Login
