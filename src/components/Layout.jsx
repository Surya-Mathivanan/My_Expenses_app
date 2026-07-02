import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Wallet, ReceiptText, ChartNoAxesColumn,
  FileText, Settings, Plus, Bell, Cloud, CloudOff, Sun, Moon,
} from 'lucide-react'
import { useState } from 'react'
import { useSettings, useSaveSettings } from '../hooks/useData'
import { isSupabaseConfigured } from '../lib/supabase'
import { APP_NAME } from '../lib/constants'
import ExpenseFormModal from './ExpenseForm'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/salary', label: 'Salary', icon: Wallet },
  { to: '/expenses', label: 'Expenses', icon: ReceiptText },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesColumn },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function SideLink({ to, label, icon: Icon, end }) {
  return (
    <NavLink to={to} end={end}>
      {({ isActive }) => (
        <motion.div
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.96 }}
          className={`relative flex items-center gap-3 px-4 py-3 rounded-2xl font-heading font-medium text-[14px] transition-colors ${
            isActive
              ? 'text-white'
              : 'text-ink/60 hover:text-ink hover:bg-black/4 dark:text-white/55 dark:hover:text-white dark:hover:bg-white/6'
          }`}
        >
          {isActive && (
            <motion.span
              layoutId="nav-pill"
              className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#8d70ff] to-[#6a48f0] shadow-[0_8px_20px_rgba(124,92,252,.4)]"
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            />
          )}
          <Icon size={18} className="relative z-10" />
          <span className="relative z-10">{label}</span>
        </motion.div>
      )}
    </NavLink>
  )
}

export default function Layout() {
  const location = useLocation()
  const { data: settings } = useSettings()
  const save = useSaveSettings()
  const [addOpen, setAddOpen] = useState(false)

  const dark = settings?.theme === 'dark'
  const toggleTheme = () => save.mutate({ theme: dark ? 'light' : 'dark' })

  return (
    <div className="min-h-screen flex bg-cream dark:bg-[#101010] text-ink dark:text-[#f1eee9]">

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 sticky top-0 h-screen p-5">
        <div className="clay flex flex-col flex-1 p-4 overflow-y-auto">
          <div className="flex items-center gap-3 px-2 pt-2 pb-6">
            <motion.div
              whileHover={{ rotate: [0, -12, 10, 0] }}
              className="grid place-items-center w-11 h-11 rounded-2xl bg-gradient-to-br from-purple to-lavender text-white text-xl shadow-[0_8px_16px_rgba(124,92,252,.35)]"
            >
              💰
            </motion.div>
            <div>
              <div className="font-heading font-bold leading-tight">{APP_NAME.split(' ')[0]}</div>
              <div className="font-heading font-bold leading-tight">{APP_NAME.split(' ').slice(1).join(' ')}</div>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            {NAV.map((n) => <SideLink key={n.to} {...n} />)}
          </nav>
          <div className="mt-auto pt-6">
            <div className="glass glass-shine rounded-2xl p-3.5 flex items-center gap-3">
              <div className="grid place-items-center w-9 h-9 rounded-xl bg-purple/15 text-purple">
                {isSupabaseConfigured ? <Cloud size={17} /> : <CloudOff size={17} />}
              </div>
              <div className="text-xs">
                <div className="font-heading font-semibold">{isSupabaseConfigured ? 'Supabase' : 'Local Mode'}</div>
                <div className="opacity-50">{isSupabaseConfigured ? 'Synced' : 'Browser storage'}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-2 pt-4">
              {settings?.avatar ? (
                <img src={settings.avatar} alt="profile" className="w-9 h-9 rounded-full object-cover ring-2 ring-purple/35 shadow-[0_4px_10px_rgba(124,92,252,.3)]" />
              ) : (
                <div className="grid place-items-center w-9 h-9 rounded-full bg-pink-soft dark:bg-pink/20 text-sm">🧑‍💻</div>
              )}
              <div className="text-xs">
                <div className="font-heading font-semibold">{settings?.profile_name || 'Surya'}</div>
                <div className="opacity-50">Personal Account</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 min-w-0 px-4 md:px-8 pt-5 pb-28 md:pb-10 max-w-[1400px]">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>

      {/* ── Mobile bottom nav (liquid glass) ── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe">
        <div className="mx-3 mb-3 glass glass-shine rounded-[1.6rem] px-2 flex items-end justify-around" style={{ paddingTop: 10, paddingBottom: 10 }}>
          {NAV.slice(0, 2).map((n) => <MobileLink key={n.to} {...n} />)}
          {/* Centre FAB — raised above the bar */}
          <div className="flex flex-col items-center" style={{ marginBottom: 14 }}>
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => setAddOpen(true)}
              aria-label="Add expense"
              className="grid place-items-center rounded-full text-white bg-gradient-to-br from-[#8d70ff] to-[#6a48f0] shadow-[0_10px_24px_rgba(124,92,252,.5),inset_0_2px_3px_rgba(255,255,255,.4)]"
              style={{ width: 56, height: 56 }}
            >
              <Plus size={28} strokeWidth={2.6} />
            </motion.button>
          </div>
          {NAV.slice(3, 5).map((n) => <MobileLink key={n.to} {...n} />)}
        </div>
      </nav>

      <ExpenseFormModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}

function MobileLink({ to, label, icon: Icon, end }) {
  return (
    <NavLink to={to} end={end} className="flex-1">
      {({ isActive }) => (
        <div className={`flex flex-col items-center gap-0.5 py-1.5 ${isActive ? 'text-purple' : 'text-ink/45 dark:text-white/45'}`}>
          <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
          <span className="text-[10px] font-heading font-semibold">{label}</span>
          {isActive && <motion.span layoutId="mob-dot" className="w-1 h-1 rounded-full bg-purple" />}
        </div>
      )}
    </NavLink>
  )
}
