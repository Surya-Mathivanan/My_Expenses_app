import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Salary from './pages/Salary'
import Expenses from './pages/Expenses'
import Analytics from './pages/Analytics'
import Reports from './pages/Reports'
import SettingsPage from './pages/Settings'
import { useSettings } from './hooks/useData'
import { setActiveCurrency } from './lib/calc'

export default function App() {
  const { data: settings } = useSettings()

  useEffect(() => {
    if (!settings) return
    document.documentElement.classList.toggle('dark', settings.theme === 'dark')
    setActiveCurrency(settings.currency)
  }, [settings])

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="salary" element={<Salary />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}
