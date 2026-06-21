import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useData } from './data/store'
import { useAuth } from './data/auth'
import { Layout } from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Clients from './pages/Clients'
import Cases from './pages/Cases'
import Hearings from './pages/Hearings'
import Appointments from './pages/Appointments'
import Tasks from './pages/Tasks'
import Documents from './pages/Documents'
import Invoices from './pages/Invoices'
import Expenses from './pages/Expenses'
import Contracts from './pages/Contracts'
import Employees from './pages/Employees'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function App(): JSX.Element {
  const { db, ready } = useData()
  const { user } = useAuth()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', db.settings.theme === 'dark')
  }, [db.settings.theme])

  if (!ready) {
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        جارٍ التحميل...
      </div>
    )
  }

  if (!user) return <Login />

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/cases" element={<Cases />} />
        <Route path="/hearings" element={<Hearings />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/contracts" element={<Contracts />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  )
}

export default App
