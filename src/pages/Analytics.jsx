import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import {
  Landmark, TrendingUp, TrendingDown, PiggyBank, Trophy, Flame,
  ChartNoAxesColumn, Layers, Radar as RadarIcon, CalendarDays,
} from 'lucide-react'
import {
  ResponsiveContainer, ComposedChart, Area, Line, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis,
  Radar, BarChart, Cell, Treemap,
} from 'recharts'
import { useSalaries, useExpenses } from '../hooks/useData'
import { lifetimeStats, monthlySeries, categoryBreakdown, growthPct, fmt, totalSalary } from '../lib/calc'
import { CATEGORY_TYPES, MONTHS, CHART_COLORS } from '../lib/constants'
import { ClayCard, CountUp, SectionTitle, Progress, Empty } from '../components/ui'

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.22)',
  background: 'rgba(255,255,255,0.72)',
  backdropFilter: 'blur(16px) saturate(180%)',
  boxShadow: '0 8px 28px rgba(34,34,34,.13), inset 0 1px 1px rgba(255,255,255,.8)',
  fontFamily: 'Manrope', fontWeight: 600, fontSize: 13,
}

function BigStat({ label, value, isMoney = true, suffix = '', color, icon: Icon, delay }) {
  return (
    <ClayCard delay={delay} className="p-5">
      <div className="flex items-center gap-3 mb-2">
        <span className="grid place-items-center w-9 h-9 rounded-xl" style={{ background: `${color}20`, color }}>
          <Icon size={17} />
        </span>
        <span className="text-xs font-heading font-medium opacity-55">{label}</span>
      </div>
      <div className="num text-2xl font-extrabold" style={{ color }}>
        {isMoney ? <CountUp value={value} /> : <><CountUp value={value} format={false} />{suffix}</>}
      </div>
    </ClayCard>
  )
}

export default function Analytics() {
  const { data: salaries = [] } = useSalaries()
  const { data: expenses = [] } = useExpenses()
  const [year, setYear] = useState(dayjs().year())

  const life = lifetimeStats(salaries, expenses)
  const series = monthlySeries(salaries, expenses)
  const yearSeries = monthlySeries(salaries, expenses, { year })
  const breakdown = categoryBreakdown(expenses)

  const highestSalary = useMemo(() =>
    [...salaries].sort((a, b) => totalSalary(b) - totalSalary(a))[0], [salaries])
  const highestExpenseMonth = useMemo(() =>
    [...series].sort((a, b) => b.expenses - a.expenses)[0], [series])

  const monthsWithData = series.filter((r) => r.expenses > 0 || r.salary > 0).length || 1
  const avgExpense = Math.round(life.spent / monthsWithData)
  const avgSavings = Math.round(life.saved / monthsWithData)

  const radarData = Object.entries(CATEGORY_TYPES).map(([key, cfg]) => {
    const bySubOfType = breakdown.bySub.filter((s) => s.type === key)
    return { category: cfg.label, value: bySubOfType.reduce((a, s) => a + s.value, 0) }
  })

  const treemapData = breakdown.bySub.slice(0, 10).map((s, i) => ({
    name: s.sub, size: s.value, fill: CHART_COLORS[i % CHART_COLORS.length],
  }))

  const years = [...new Set(series.map((r) => r.year))].sort()
  const yearlyComparison = years.map((y) => {
    const rows = series.filter((r) => r.year === y)
    return {
      name: String(y),
      salary: rows.reduce((a, r) => a + r.salary, 0),
      expenses: rows.reduce((a, r) => a + r.expenses, 0),
    }
  })

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading font-bold text-2xl md:text-[28px]">
          <span className="gradient-title">Analytics</span> 📊
        </h1>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="clay-input !w-auto glass !bg-transparent">
          {(years.length ? years : [dayjs().year()]).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Lifetime stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <BigStat delay={0} icon={Landmark} label="Lifetime Salary" value={life.income} color="#7c5cfc" />
        <BigStat delay={0.05} icon={TrendingDown} label="Lifetime Expenses" value={life.spent} color="#ef5f96" />
        <BigStat delay={0.1} icon={PiggyBank} label="Lifetime Savings" value={life.saved} color="#19b184" />
        <BigStat delay={0.15} icon={TrendingUp} label="Savings Rate" value={life.savingsPct} isMoney={false} suffix="%" color="#e3a008" />
        <BigStat delay={0.2} icon={ChartNoAxesColumn} label="Avg Monthly Expense" value={avgExpense} color="#5cb8fc" />
      </div>

      {/* Records */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Trophy, label: 'Highest Salary Month', value: highestSalary ? `${MONTHS[highestSalary.month - 1].slice(0, 3)} ${highestSalary.year} · ${fmt(totalSalary(highestSalary))}` : '—', color: '#e3a008' },
          { icon: Flame, label: 'Highest Expense Month', value: highestExpenseMonth ? `${highestExpenseMonth.fullName} · ${fmt(highestExpenseMonth.expenses)}` : '—', color: '#ef5f96' },
          { icon: PiggyBank, label: 'Average Monthly Savings', value: fmt(avgSavings), color: '#19b184' },
          { icon: TrendingUp, label: 'Salary Growth', value: `${growthPct(series, 'salary') >= 0 ? '+' : ''}${growthPct(series, 'salary')}% · Expenses ${growthPct(series, 'expenses') >= 0 ? '+' : ''}${growthPct(series, 'expenses')}%`, color: '#7c5cfc' },
        ].map((s, i) => (
          <ClayCard key={s.label} delay={i * 0.05} className="p-4 flex items-center gap-3 glass !bg-transparent">
            <span className="grid place-items-center w-10 h-10 rounded-xl shrink-0" style={{ background: `${s.color}22`, color: s.color }}>
              <s.icon size={18} />
            </span>
            <div className="min-w-0">
              <div className="text-[11px] font-heading opacity-55">{s.label}</div>
              <div className="num text-sm font-bold truncate">{s.value}</div>
            </div>
          </ClayCard>
        ))}
      </div>

      {/* Big trend */}
      <ClayCard stack className="p-6">
        <SectionTitle icon={TrendingUp}>Salary · Expenses · Savings — Lifetime</SectionTitle>
        {series.length ? (
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={series} margin={{ top: 8, right: 12, left: -4 }}>
              <defs>
                <linearGradient id="anSav" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8fe3cf" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#8fe3cf" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(124,92,252,.09)" vertical={false} />
              <XAxis dataKey="fullName" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => fmt(v, { compact: true })} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} />
              <Legend iconType="square" iconSize={10} />
              <Area type="linear" dataKey="savings" name="Savings" stroke="#2bbd97" strokeWidth={2.5} fill="url(#anSav)" animationDuration={1400} />
              <Bar dataKey="expenses" name="Expenses" fill="#f8a5c2" radius={[4, 4, 0, 0]} barSize={18} animationDuration={1200} />
              <Line type="linear" dataKey="salary" name="Salary" stroke="#7c5cfc" strokeWidth={3} dot={{ r: 4, fill: '#7c5cfc', strokeWidth: 2, stroke: '#fff' }} animationDuration={1400} />
            </ComposedChart>
          </ResponsiveContainer>
        ) : <Empty title="No data yet" hint="Add salaries and expenses to see trends" />}
      </ClayCard>

      {/* Radar + treemap */}
      <div className="grid lg:grid-cols-2 gap-5">
        <ClayCard className="p-6">
          <SectionTitle icon={RadarIcon}>Spending Radar</SectionTitle>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData} outerRadius="75%">
              <PolarGrid stroke="rgba(124,92,252,.2)" />
              <PolarAngleAxis dataKey="category" tick={{ fontFamily: 'Poppins', fontSize: 12, fontWeight: 600 }} />
              <Radar dataKey="value" stroke="#7c5cfc" fill="#7c5cfc" fillOpacity={0.35} animationDuration={1400} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} />
            </RadarChart>
          </ResponsiveContainer>
        </ClayCard>

        <ClayCard className="p-6">
          <SectionTitle icon={Layers}>Category Treemap</SectionTitle>
          {treemapData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <Treemap
                data={treemapData} dataKey="size" nameKey="name"
                stroke="#fff" animationDuration={1200}
                content={<TreemapCell />}
              />
            </ResponsiveContainer>
          ) : <Empty title="No categories yet" />}
        </ClayCard>
      </div>

      {/* Yearly comparison + monthly comparison */}
      <div className="grid lg:grid-cols-2 gap-5">
        <ClayCard className="p-6">
          <SectionTitle icon={CalendarDays}>Yearly Comparison</SectionTitle>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={yearlyComparison} margin={{ top: 8, right: 8, left: -4 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(124,92,252,.09)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => fmt(v, { compact: true })} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} cursor={{ fill: 'rgba(124,92,252,.05)' }} />
              <Legend iconType="square" iconSize={10} />
              <Bar dataKey="salary" name="Salary" fill="#7c5cfc" radius={[4, 4, 0, 0]} animationDuration={1200} />
              <Bar dataKey="expenses" name="Expenses" fill="#f8a5c2" radius={[4, 4, 0, 0]} animationDuration={1200} />
            </BarChart>
          </ResponsiveContainer>
        </ClayCard>

        <ClayCard className="p-6">
          <SectionTitle icon={ChartNoAxesColumn}>{year} Month by Month</SectionTitle>
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={yearSeries} margin={{ top: 8, right: 8, left: -4 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(124,92,252,.09)" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => fmt(v, { compact: true })} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(v)} />
              <Bar dataKey="expenses" name="Expenses" fill="#f8a5c2" radius={[4, 4, 0, 0]} animationDuration={1200} />
              <Line type="linear" dataKey="savings" name="Savings" stroke="#2bbd97" strokeWidth={3} dot={{ r: 4, fill: '#2bbd97', strokeWidth: 2, stroke: '#fff' }} animationDuration={1400} />
            </ComposedChart>
          </ResponsiveContainer>
        </ClayCard>
      </div>

      {/* Detailed breakdown */}
      <ClayCard className="p-6">
        <SectionTitle icon={Layers}>Detailed Category Breakdown</SectionTitle>
        {breakdown.bySub.length ? (
          <div className="grid md:grid-cols-2 gap-x-10 gap-y-4">
            {breakdown.bySub.map((s, i) => (
              <div key={`${s.type}-${s.sub}`}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-heading font-medium flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: CATEGORY_TYPES[s.type]?.color }} />
                    {s.sub}
                    <span className="text-[10px] opacity-40">({CATEGORY_TYPES[s.type]?.label})</span>
                  </span>
                  <span className="num opacity-65">{fmt(s.value)} · {s.pct}%</span>
                </div>
                <Progress pct={s.pct} color={CATEGORY_TYPES[s.type]?.color} />
              </div>
            ))}
          </div>
        ) : <Empty title="No expense data yet" />}
      </ClayCard>
    </div>
  )
}

function TreemapCell({ x, y, width, height, name, fill }) {
  if (width < 4 || height < 4) return null
  return (
    <g>
      <rect x={x + 2} y={y + 2} width={width - 4} height={height - 4} rx={10} fill={fill} opacity={0.9} />
      {width > 70 && height > 34 && (
        <text x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle"
          fill="#fff" fontFamily="Poppins" fontWeight="600" fontSize={11}>
          {name}
        </text>
      )}
    </g>
  )
}
