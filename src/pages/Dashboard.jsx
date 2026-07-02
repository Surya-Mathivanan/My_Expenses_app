import { useState, useRef, useEffect } from 'react'
import dayjs from 'dayjs'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Wallet, ShoppingBag, PiggyBank, HeartPulse, CalendarDays, Coins,
  PieChart as PieIcon, TrendingUp, ChartColumnBig, Sparkles, Clock,
  ChevronLeft, ChevronRight, Sun, Moon, Settings,
} from 'lucide-react'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line,
  XAxis, YAxis, CartesianGrid, BarChart, Bar, AreaChart, Area, Legend,
} from 'recharts'
import { NavLink } from 'react-router-dom'
import { useSalaries, useExpenses, useSettings, useSaveSettings } from '../hooks/useData'
import { monthStats, monthlySeries, categoryBreakdown, weeklySpending, fmt } from '../lib/calc'
import { CATEGORY_TYPES, MONTHS, CHART_COLORS } from '../lib/constants'
import { ClayCard, CountUp, Gauge, PaperWave, SectionTitle, Empty, Progress } from '../components/ui'


const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.22)',
  background: 'rgba(255,255,255,0.72)',
  backdropFilter: 'blur(16px) saturate(180%)',
  boxShadow: '0 8px 28px rgba(34,34,34,.13), inset 0 1px 1px rgba(255,255,255,.8)',
  fontFamily: 'Manrope', fontWeight: 600, fontSize: 13,
}

const POP_W = 244  // popover width

function MonthPicker({ month, year, setMonth, setYear }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos]   = useState({ top: 0, left: 0 })
  const btnRef          = useRef(null)
  const popRef          = useRef(null)

  // Close on outside click
  useEffect(() => {
    const h = (e) => {
      if (
        btnRef.current && !btnRef.current.contains(e.target) &&
        popRef.current && !popRef.current.contains(e.target)
      ) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const openPicker = () => {
    if (btnRef.current) {
      const r  = btnRef.current.getBoundingClientRect()
      const vw = window.innerWidth
      // Align right edge of popup to right edge of button, but clamp to screen
      const left = Math.max(8, Math.min(r.right - POP_W, vw - POP_W - 8))
      setPos({ top: r.bottom + 6, left })
    }
    setOpen((o) => !o)
  }

  return (
    <>
      {/* Trigger */}
      <button
        ref={btnRef}
        onClick={openPicker}
        className="glass glass-shine rounded-2xl px-4 py-2.5 flex items-center gap-2 cursor-pointer"
      >
        <CalendarDays size={16} className="text-purple" />
        <span className="font-heading font-bold text-sm">{MONTHS[month - 1].slice(0, 3)}</span>
        <span className="font-heading font-semibold text-sm opacity-60">{year}</span>
      </button>

      {/* Popover — fixed so it never clips inside any container */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={popRef}
            key="mp"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: POP_W, zIndex: 9999 }}
            className="clay p-4 shadow-[0_20px_60px_rgba(0,0,0,.28)]"
          >
            {/* Year row */}
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setYear((y) => y - 1)}
                className="grid place-items-center w-8 h-8 rounded-xl"
                style={{ background: 'rgba(124,92,252,.12)', color: '#7c5cfc' }}
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-heading font-bold text-sm">{year}</span>
              <button
                onClick={() => setYear((y) => y + 1)}
                className="grid place-items-center w-8 h-8 rounded-xl"
                style={{ background: 'rgba(124,92,252,.12)', color: '#7c5cfc' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Month grid — 3 columns, all 12 months */}
            <div className="grid grid-cols-3 gap-1.5">
              {MONTHS.map((m, i) => {
                const active = month === i + 1
                return (
                  <motion.button
                    key={m} whileTap={{ scale: 0.9 }}
                    onClick={() => { setMonth(i + 1); setOpen(false) }}
                    className="py-2 rounded-xl text-[12px] font-heading font-bold transition-all"
                    style={
                      active
                        ? { background: '#7c5cfc', color: '#fff', boxShadow: '0 4px 12px rgba(124,92,252,.4)' }
                        : { background: 'rgba(128,128,128,.1)', color: 'inherit' }
                    }
                  >
                    {m.slice(0, 3)}
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function StatCard({ icon: Icon, label, value, isMoney = true, suffix, bg, accent, wave, delay, children }) {
  return (
    <ClayCard delay={delay} className="relative overflow-hidden p-5" style={{ background: bg }}>
      <PaperWave color={wave} />
      <div className="relative z-10">
        <div
          className="grid place-items-center w-11 h-11 rounded-2xl mb-3 shadow-[0_6px_14px_rgba(34,34,34,.12),inset_0_2px_3px_rgba(255,255,255,.6)]"
          style={{ background: '#fff', color: accent }}
        >
          <Icon size={20} strokeWidth={2.2} />
        </div>
        <div className="text-[12px] font-heading font-medium text-ink/55">{label}</div>
        <div className="num text-[26px] font-extrabold mt-0.5" style={{ color: accent }}>
          {children || (
            isMoney ? <CountUp value={value} /> : <><CountUp value={value} format={false} />{suffix}</>
          )}
        </div>
      </div>
    </ClayCard>
  )
}

export default function Dashboard() {
  const now = dayjs()
  const [month, setMonth] = useState(now.month() + 1)
  const [year, setYear] = useState(now.year())
  const { data: salaries = [] } = useSalaries()
  const { data: expenses = [] } = useExpenses()
  const { data: settings } = useSettings()
  const saveSettings = useSaveSettings()
  const dark = settings?.theme === 'dark'
  const toggleTheme = () => saveSettings.mutate({ theme: dark ? 'light' : 'dark' })

  const stats = monthStats(salaries, expenses, month, year)
  const series = monthlySeries(salaries, expenses).slice(-6)
  const breakdown = categoryBreakdown(stats.monthExpenses)
  const weekly = weeklySpending(stats.monthExpenses, month, year)
  const recent = [...stats.monthExpenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const budget = settings?.monthly_budget || 0

  const pieData = breakdown.byType.map((t) => ({
    name: CATEGORY_TYPES[t.type]?.label || t.type,
    value: t.value,
    color: CATEGORY_TYPES[t.type]?.color || '#999',
  }))

  const insights = []
  if (stats.health.label === 'Healthy' && stats.income) insights.push({ emoji: '🌟', text: 'You are doing great! Keep going!' })
  if (budget && stats.spent > budget) insights.push({ emoji: '⚠️', text: `You crossed your ${fmt(budget)} monthly budget.` })
  if (breakdown.bySub[0]) insights.push({ emoji: '🔥', text: `Top spend: ${breakdown.bySub[0].sub} (${fmt(breakdown.bySub[0].value)})` })
  if (stats.savingsPct >= 40) insights.push({ emoji: '💎', text: `Saving ${stats.savingsPct}% of income — excellent!` })
  if (!insights.length) insights.push({ emoji: '🪄', text: 'Add salary & expenses to unlock insights.' })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center md:justify-between gap-4 pt-2 text-center md:text-left">
        <div className="flex flex-col md:flex-row items-center gap-3 md:gap-4">
          {settings?.avatar && (
            <motion.img
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              src={settings.avatar} alt="profile"
              className="w-14 h-14 rounded-full object-cover ring-4 ring-white dark:ring-white/15 shadow-[0_10px_24px_rgba(124,92,252,.35)]"
            />
          )}
          <div>
          <motion.h1
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
            className="font-heading font-bold text-2xl md:text-[28px]"
          >
            <span className="gradient-title">{settings?.profile_name || 'Surya'}</span>{' '}
            <motion.span
              className="inline-block origin-[70%_70%]"
              animate={{ rotate: [0, 18, -8, 18, 0] }}
              transition={{ duration: 1.4, delay: 0.5 }}
            >
              👋
            </motion.span>
          </motion.h1>
          <p className="text-sm opacity-50 mt-0.5">
            Here's your financial overview for <span className="text-purple font-semibold">{MONTHS[month - 1]} {year}</span>
          </p>
          </div>
        </div>
        {/* Right side: MonthPicker + mobile-only quick actions */}
        <div className="flex items-center gap-2">
          <MonthPicker month={month} year={year} setMonth={setMonth} setYear={setYear} />

          {/* Theme toggle — mobile only (desktop has sidebar) */}
          <MobileQuickActions dark={dark} toggleTheme={toggleTheme} />
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard delay={0} icon={Wallet} label="This Month Salary" value={stats.income} bg="linear-gradient(150deg,#f2edff,#e4dbff)" accent="#7c5cfc" wave="rgba(184,156,255,.35)" />
        <StatCard delay={0.05} icon={ShoppingBag} label="Total Expenses" value={stats.spent} bg="linear-gradient(150deg,#ffeef5,#ffdfeb)" accent="#ef5f96" wave="rgba(248,165,194,.4)" />
        <StatCard delay={0.1} icon={Coins} label="Remaining Balance" value={stats.remaining} bg="linear-gradient(150deg,#e7faf3,#d4f5e8)" accent="#19b184" wave="rgba(143,227,207,.45)" />
        <StatCard delay={0.15} icon={PiggyBank} label="Savings" value={Math.max(0, stats.savingsPct)} isMoney={false} suffix="%" bg="linear-gradient(150deg,#fff6df,#ffedc2)" accent="#e3a008" wave="rgba(255,209,102,.4)" />
        <StatCard delay={0.2} icon={HeartPulse} label="Budget Health" bg="linear-gradient(150deg,#e9f3ff,#d8eaff)" accent={stats.health.color} wave="rgba(124,180,252,.35)">
          <span className="font-heading text-xl">{stats.health.label} {stats.health.emoji}</span>
        </StatCard>
        <StatCard delay={0.25} icon={CalendarDays} label="Avg Daily Spending" value={Math.round(stats.avgDaily)} bg="linear-gradient(150deg,#f5eeff,#ffe9f6)" accent="#b06ae0" wave="rgba(184,156,255,.3)" />
      </div>

      {/* Gauge + Pie */}
      <div className="grid lg:grid-cols-2 gap-5">
        <ClayCard stack className="p-6">
          <SectionTitle icon={HeartPulse}>Budget Health</SectionTitle>
          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <Gauge pct={stats.health.pct} label={stats.health.label} color={stats.health.color} emoji={stats.health.emoji} />
            <div className="space-y-2.5 text-sm">
              {[
                ['0% – 50%', 'Healthy', '#34c99a'],
                ['50% – 75%', 'Moderate', '#e3a008'],
                ['75% – 90%', 'Tight', '#ff7d3c'],
                ['90%+', 'Critical', '#f0607a'],
              ].map(([range, label, color]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                  <span className="num opacity-60 w-20">{range}</span>
                  <span className="font-heading font-semibold" style={{ color }}>{label}</span>
                </div>
              ))}
              <p className="text-xs opacity-45 pt-2">Spending {stats.health.pct}% of this month's income.</p>
            </div>
          </div>
        </ClayCard>

        <ClayCard className="p-6">
          <SectionTitle icon={PieIcon}>Expense Distribution</SectionTitle>
          {pieData.length ? (
            <div className="grid sm:grid-cols-2 gap-2 items-center">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={pieData} dataKey="value" innerRadius={50} outerRadius={86}
                    paddingAngle={3} cornerRadius={0} animationDuration={1200} animationBegin={200}
                    strokeWidth={2} stroke="rgba(255,255,255,0.15)"
                  >
                    {pieData.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {breakdown.byType.map((t) => (
                  <div key={t.type} className="flex items-center gap-3 text-sm">
                    <span className="w-3 h-3 rounded-full" style={{ background: CATEGORY_TYPES[t.type]?.color }} />
                    <span className="font-heading font-medium flex-1">{CATEGORY_TYPES[t.type]?.label}</span>
                    <span className="num opacity-60">{t.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <Empty title="No expenses this month" hint="Add one from the Expenses page" />}
        </ClayCard>
      </div>

      {/* Trend + weekly */}
      <div className="grid lg:grid-cols-5 gap-5">
        <ClayCard className="p-6 lg:col-span-3">
          <SectionTitle icon={TrendingUp}>Monthly Trend — Salary vs Expenses</SectionTitle>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={series} margin={{ top: 8, right: 12, left: -8 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(124,92,252,.09)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => fmt(v, { compact: true })} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} />
              <Legend iconType="square" iconSize={10} />
              <Line type="linear" dataKey="salary" name="Salary" stroke="#7c5cfc" strokeWidth={3} dot={{ r: 4, fill: '#7c5cfc', strokeWidth: 2, stroke: '#fff' }} animationDuration={1400} />
              <Line type="linear" dataKey="expenses" name="Expenses" stroke="#f472a4" strokeWidth={3} dot={{ r: 4, fill: '#f472a4', strokeWidth: 2, stroke: '#fff' }} animationDuration={1400} />
            </LineChart>
          </ResponsiveContainer>
        </ClayCard>

        <ClayCard className="p-6 lg:col-span-2">
          <SectionTitle icon={ChartColumnBig}>Weekly Spending</SectionTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weekly} margin={{ top: 8, right: 8, left: -8 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(124,92,252,.09)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => fmt(v, { compact: true })} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} cursor={{ fill: 'rgba(124,92,252,.05)', radius: 4 }} />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]} animationDuration={1200}>
                {weekly.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ClayCard>
      </div>

      {/* Savings area + categories + recent */}
      <div className="grid lg:grid-cols-3 gap-5">
        <ClayCard className="p-6">
          <SectionTitle icon={PiggyBank}>Savings Trend</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={series} margin={{ top: 8, right: 8, left: -8 }}>
              <defs>
                <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8fe3cf" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="#8fe3cf" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} />
              <Area type="monotone" dataKey="savings" name="Savings" stroke="#2bbd97" strokeWidth={3} fill="url(#savGrad)" animationDuration={1400} />
            </AreaChart>
          </ResponsiveContainer>
        </ClayCard>

        <ClayCard className="p-6">
          <SectionTitle icon={Sparkles}>Top Categories</SectionTitle>
          {breakdown.bySub.length ? (
            <div className="space-y-4">
              {breakdown.bySub.slice(0, 5).map((s, i) => (
                <div key={`${s.type}-${s.sub}`}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-heading font-medium">{s.sub}</span>
                    <span className="num opacity-60">{fmt(s.value)} · {s.pct}%</span>
                  </div>
                  <Progress pct={s.pct} color={CHART_COLORS[i % CHART_COLORS.length]} />
                </div>
              ))}
            </div>
          ) : <Empty emoji="🌱" title="Nothing yet" hint="Your categories will appear here" />}
        </ClayCard>

        <ClayCard className="p-6">
          <SectionTitle icon={Clock}>Recent Expenses</SectionTitle>
          {recent.length ? (
            <div className="space-y-3">
              {recent.map((e, i) => (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                  className="flex items-center gap-3 rounded-2xl p-2.5 hover:bg-black/3 dark:hover:bg-white/5 transition-colors"
                >
                  <span
                    className="grid place-items-center w-9 h-9 rounded-xl text-white text-xs font-bold shrink-0"
                    style={{ background: CATEGORY_TYPES[e.category]?.color }}
                  >
                    {e.subcategory[0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-heading font-semibold truncate">{e.subcategory}</div>
                    <div className="text-[11px] opacity-45">{dayjs(e.date).format('DD MMM')} · {CATEGORY_TYPES[e.category]?.label}</div>
                  </div>
                  <span className="num text-sm font-bold text-[#ef5f96]">-{fmt(e.amount)}</span>
                </motion.div>
              ))}
            </div>
          ) : <Empty emoji="🧾" title="No recent expenses" />}
        </ClayCard>
      </div>

      {/* Quick insights */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.slice(0, 4).map((ins, i) => (
          <ClayCard key={i} delay={i * 0.06} className="glass !bg-transparent p-4 flex items-center gap-3">
            <span className="text-2xl">{ins.emoji}</span>
            <span className="text-[13px] font-heading font-medium leading-snug">{ins.text}</span>
          </ClayCard>
        ))}
      </div>
    </div>
  )
}

function MobileQuickActions({ dark, toggleTheme }) {
  return (
    <div className="md:hidden flex items-center gap-2 ml-2">
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="grid place-items-center w-9 h-9 rounded-2xl glass glass-shine"
      >
        <AnimatePresence mode="wait" initial={false}>
          {dark ? (
            <motion.span key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Sun size={17} className="text-[#e3a008]" />
            </motion.span>
          ) : (
            <motion.span key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Moon size={17} className="text-purple" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <NavLink to="/settings">
        {({ isActive }) => (
          <motion.div
            whileTap={{ scale: 0.85 }}
            className="grid place-items-center w-9 h-9 rounded-2xl transition-all"
            style={isActive
              ? { background: '#7c5cfc', color: '#fff', boxShadow: '0 4px 12px rgba(124,92,252,.4)' }
              : { background: 'rgba(124,92,252,.1)', color: '#7c5cfc' }
            }
          >
            <Settings size={17} strokeWidth={isActive ? 2.5 : 2} />
          </motion.div>
        )}
      </NavLink>
    </div>
  )
}
