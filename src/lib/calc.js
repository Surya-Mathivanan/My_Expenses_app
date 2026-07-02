import dayjs from 'dayjs'
import { CURRENCIES, DEFAULT_CURRENCY } from './constants'

let activeCurrency = DEFAULT_CURRENCY
export const setActiveCurrency = (c) => { if (CURRENCIES[c]) activeCurrency = c }

export function fmt(amount, { compact = false } = {}) {
  const { symbol, locale } = CURRENCIES[activeCurrency] || CURRENCIES.INR
  const n = Number(amount) || 0
  if (compact && Math.abs(n) >= 1000) {
    return symbol + new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
  }
  return symbol + new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n)
}

export const monthKey = (m, y) => `${y}-${String(m).padStart(2, '0')}`

export function totalSalary(row) {
  if (!row) return 0
  return (Number(row.salary) || 0) + (Number(row.bonus) || 0)
}

export function budgetHealth(spent, income) {
  if (!income) return { label: 'No Data', pct: 0, color: '#a3a3a3', emoji: '💤' }
  const pct = Math.min(150, Math.round((spent / income) * 100))
  if (pct < 50) return { label: 'Healthy', pct, color: '#34c99a', emoji: '😊' }
  if (pct < 75) return { label: 'Moderate', pct, color: '#ffd166', emoji: '🙂' }
  if (pct < 90) return { label: 'Tight', pct, color: '#ff9e5e', emoji: '😬' }
  return { label: 'Critical', pct, color: '#f0607a', emoji: '🚨' }
}

export function monthStats(salaries, expenses, month, year) {
  const sal = salaries.find((s) => s.month === month && s.year === year)
  const income = totalSalary(sal)
  const monthExpenses = expenses.filter((e) => {
    const d = dayjs(e.date)
    return d.month() + 1 === month && d.year() === year
  })
  const spent = monthExpenses.reduce((a, e) => a + Number(e.amount), 0)
  const remaining = income - spent
  const savingsPct = income ? Math.round((remaining / income) * 100) : 0
  const now = dayjs()
  const isCurrent = now.month() + 1 === month && now.year() === year
  const daysElapsed = isCurrent ? now.date() : dayjs(`${year}-${month}-01`).daysInMonth()
  const avgDaily = daysElapsed ? spent / daysElapsed : 0
  return { salaryRow: sal, income, spent, remaining, savingsPct, avgDaily, monthExpenses, health: budgetHealth(spent, income) }
}

export function lifetimeStats(salaries, expenses) {
  const income = salaries.reduce((a, s) => a + totalSalary(s), 0)
  const spent = expenses.reduce((a, e) => a + Number(e.amount), 0)
  const saved = income - spent
  const savingsPct = income ? Math.round((saved / income) * 100) : 0
  return { income, spent, saved, savingsPct }
}

// [{ key, name, month, year, salary, expenses, savings }] sorted asc
export function monthlySeries(salaries, expenses, { year } = {}) {
  const map = new Map()
  const touch = (m, y) => {
    const k = monthKey(m, y)
    if (!map.has(k)) map.set(k, { key: k, month: m, year: y, name: dayjs(`${y}-${m}-01`).format('MMM'), fullName: dayjs(`${y}-${m}-01`).format('MMM YYYY'), salary: 0, expenses: 0 })
    return map.get(k)
  }
  salaries.forEach((s) => { if (!year || s.year === year) { touch(s.month, s.year).salary += totalSalary(s) } })
  expenses.forEach((e) => {
    const d = dayjs(e.date)
    if (!year || d.year() === year) touch(d.month() + 1, d.year()).expenses += Number(e.amount)
  })
  return [...map.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((r) => ({ ...r, savings: r.salary - r.expenses }))
}

export function categoryBreakdown(expenses) {
  const byType = {}
  const bySub = {}
  let total = 0
  expenses.forEach((e) => {
    const amt = Number(e.amount)
    total += amt
    byType[e.category] = (byType[e.category] || 0) + amt
    const k = `${e.category}|${e.subcategory}`
    bySub[k] = (bySub[k] || 0) + amt
  })
  return {
    total,
    byType: Object.entries(byType).map(([k, v]) => ({ type: k, value: v, pct: total ? Math.round((v / total) * 100) : 0 })),
    bySub: Object.entries(bySub)
      .map(([k, v]) => {
        const [type, sub] = k.split('|')
        return { type, sub, value: v, pct: total ? Math.round((v / total) * 100) : 0 }
      })
      .sort((a, b) => b.value - a.value),
  }
}

export function weeklySpending(monthExpenses, month, year) {
  const weeks = [0, 0, 0, 0, 0]
  monthExpenses.forEach((e) => {
    const day = dayjs(e.date).date()
    weeks[Math.min(4, Math.floor((day - 1) / 7))] += Number(e.amount)
  })
  return weeks.map((v, i) => ({ name: `Week ${i + 1}`, amount: v }))
}

export function growthPct(series, field) {
  const vals = series.map((r) => r[field]).filter((v) => v > 0)
  if (vals.length < 2) return 0
  const first = vals[0]
  const last = vals[vals.length - 1]
  return first ? Math.round(((last - first) / first) * 100) : 0
}
