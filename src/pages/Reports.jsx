import { useState } from 'react'
import dayjs from 'dayjs'
import { FileText, Download, Printer, Landmark, TrendingDown, PiggyBank, ChartColumnBig, Flame } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSalaries, useExpenses } from '../hooks/useData'
import { monthlySeries, categoryBreakdown, fmt, totalSalary } from '../lib/calc'
import { CATEGORY_TYPES, MONTHS } from '../lib/constants'
import { ClayCard, SectionTitle, CountUp, Progress, Empty } from '../components/ui'

function downloadCSV(filename, rows) {
  if (!rows.length) return toast.error('Nothing to export')
  const header = Object.keys(rows[0]).join(',')
  const body = rows.map((r) => Object.values(r).map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob([header + '\n' + body], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
  toast.success('Exported ' + filename)
}

const TABS = ['Overview', 'Monthly', 'Categories']

export default function Reports() {
  const { data: salaries = [] } = useSalaries()
  const { data: expenses = [] } = useExpenses()
  const [tab, setTab] = useState('Overview')
  const [year, setYear] = useState(dayjs().year())

  const years = [...new Set([...salaries.map((s) => s.year), ...expenses.map((e) => dayjs(e.date).year())])].sort()
  const yearSalaries = salaries.filter((s) => s.year === year)
  const yearExpenses = expenses.filter((e) => dayjs(e.date).year() === year)
  const income = yearSalaries.reduce((a, s) => a + totalSalary(s), 0)
  const spent = yearExpenses.reduce((a, e) => a + Number(e.amount), 0)
  const series = monthlySeries(salaries, expenses, { year })
  const breakdown = categoryBreakdown(yearExpenses)
  const monthsCount = series.filter((r) => r.salary || r.expenses).length || 1
  const worst = [...series].sort((a, b) => b.expenses - a.expenses)[0]

  const exportExpenses = () =>
    downloadCSV(`expenses-${year}.csv`, yearExpenses.map((e) => ({
      date: e.date, category: CATEGORY_TYPES[e.category]?.label, subcategory: e.subcategory,
      amount: e.amount, description: e.description || '',
    })))

  const exportMonthly = () =>
    downloadCSV(`monthly-report-${year}.csv`, series.map((r) => ({
      month: r.fullName, salary: r.salary, expenses: r.expenses, savings: r.savings,
      savings_pct: r.salary ? Math.round((r.savings / r.salary) * 100) + '%' : '—',
    })))

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading font-bold text-2xl md:text-[28px]">
          <span className="gradient-title">Reports</span> 📑
        </h1>
        <div className="flex items-center gap-2 flex-wrap print:hidden">
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="clay-input !w-auto">
            {(years.length ? years : [dayjs().year()]).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <button onClick={exportMonthly} className="btn-ghost text-sm"><Download size={15} /> Monthly CSV</button>
          <button onClick={exportExpenses} className="btn-ghost text-sm"><Download size={15} /> Expenses CSV</button>
          <button onClick={() => window.print()} className="btn-clay !py-2.5 !px-4 text-sm"><Printer size={15} /> Print / PDF</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 print:hidden">
        {TABS.map((t) => (
          <button
            key={t} onClick={() => setTab(t)}
            className="px-5 py-2 rounded-full font-heading font-semibold text-sm transition-all"
            style={tab === t
              ? { background: '#19b184', color: '#fff', boxShadow: '0 8px 18px rgba(25,177,132,.4)' }
              : { background: 'rgba(0,0,0,.05)' }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="space-y-4">
          {[
            { icon: Landmark, label: 'Total Salary', sub: 'This Year', value: income, color: '#7c5cfc' },
            { icon: TrendingDown, label: 'Total Expenses', sub: 'This Year', value: spent, color: '#ef5f96' },
            { icon: PiggyBank, label: 'Total Savings', sub: 'This Year', value: income - spent, color: '#19b184' },
            { icon: ChartColumnBig, label: 'Average Monthly Expense', sub: 'This Year', value: Math.round(spent / monthsCount), color: '#e3a008' },
            { icon: Flame, label: 'Highest Expense Month', sub: worst?.expenses ? worst.fullName : '—', value: worst?.expenses || 0, color: '#b06ae0' },
          ].map((row, i) => (
            <ClayCard key={row.label} delay={i * 0.05} className="p-5 flex items-center gap-4">
              <span className="grid place-items-center w-12 h-12 rounded-2xl shrink-0" style={{ background: `${row.color}1d`, color: row.color }}>
                <row.icon size={21} />
              </span>
              <div className="flex-1">
                <div className="font-heading font-semibold">{row.label}</div>
                <div className="text-xs opacity-45">{row.sub}</div>
              </div>
              <div className="num text-xl md:text-2xl font-extrabold" style={{ color: row.color }}>
                <CountUp value={row.value} />
              </div>
            </ClayCard>
          ))}
        </div>
      )}

      {tab === 'Monthly' && (
        <ClayCard hover={false} className="p-6 overflow-x-auto">
          <SectionTitle icon={FileText}>Monthly Report — {year}</SectionTitle>
          {series.length ? (
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="text-left text-xs opacity-50 font-heading">
                  <th className="pb-3">Month</th><th className="pb-3">Salary</th>
                  <th className="pb-3">Expenses</th><th className="pb-3">Savings</th><th className="pb-3">Rate</th>
                </tr>
              </thead>
              <tbody>
                {series.map((r) => (
                  <tr key={r.key} className="border-t border-black/5 dark:border-white/8">
                    <td className="py-3 font-heading font-semibold">{r.fullName}</td>
                    <td className="num text-purple">{fmt(r.salary)}</td>
                    <td className="num text-[#ef5f96]">{fmt(r.expenses)}</td>
                    <td className="num text-[#19b184]">{fmt(r.savings)}</td>
                    <td className="num opacity-60">{r.salary ? Math.round((r.savings / r.salary) * 100) + '%' : '—'}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-purple/25 font-bold">
                  <td className="py-3 font-heading">Total</td>
                  <td className="num text-purple">{fmt(income)}</td>
                  <td className="num text-[#ef5f96]">{fmt(spent)}</td>
                  <td className="num text-[#19b184]">{fmt(income - spent)}</td>
                  <td className="num">{income ? Math.round(((income - spent) / income) * 100) + '%' : '—'}</td>
                </tr>
              </tbody>
            </table>
          ) : <Empty title={`No data for ${year}`} />}
        </ClayCard>
      )}

      {tab === 'Categories' && (
        <ClayCard hover={false} className="p-6">
          <SectionTitle icon={FileText}>Category Report — {year}</SectionTitle>
          {breakdown.bySub.length ? (
            <div className="space-y-4">
              {breakdown.bySub.map((s) => (
                <div key={`${s.type}-${s.sub}`}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-heading font-medium">
                      {s.sub} <span className="text-[10px] opacity-40">({CATEGORY_TYPES[s.type]?.label})</span>
                    </span>
                    <span className="num opacity-65">{fmt(s.value)} · {s.pct}%</span>
                  </div>
                  <Progress pct={s.pct} color={CATEGORY_TYPES[s.type]?.color} />
                </div>
              ))}
            </div>
          ) : <Empty title={`No expenses in ${year}`} />}
        </ClayCard>
      )}
    </div>
  )
}
