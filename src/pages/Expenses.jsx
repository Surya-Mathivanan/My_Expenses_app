import { useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, Pencil, Trash2, TrendingDown, Filter } from 'lucide-react'
import { useExpenses, useDeleteExpense } from '../hooks/useData'
import { CATEGORY_TYPES, MONTHS } from '../lib/constants'
import { fmt } from '../lib/calc'
import { ClayCard, Empty } from '../components/ui'
import ExpenseFormModal from '../components/ExpenseForm'

const SUB_EMOJI = {
  'Food & Dining': '🍽️', Petrol: '⛽', Shopping: '🛍️', Recharge: '📱', Entertainment: '🎬',
  Travel: '✈️', Subscription: '📺', Health: '💊', Education: '📚',
  'Home Expenses': '🏠', Medicine: '💊', Electricity: '⚡', Groceries: '🛒', Rent: '🔑',
  'House Maintenance': '🔧', Friends: '🤝', Gift: '🎁', Donation: '💝', Investment: '📈',
  Unexpected: '⚡', Miscellaneous: '📦', Others: '📦',
}

export default function Expenses() {
  const { data: expenses = [] } = useExpenses()
  const remove = useDeleteExpense()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState(dayjs().month() + 1)
  const [year, setYear] = useState(dayjs().year())
  const [allTime, setAllTime] = useState(false)
  const [modal, setModal] = useState({ open: false, editing: null })

  const filtered = useMemo(() => expenses.filter((e) => {
    if (tab !== 'all' && e.category !== tab) return false
    if (!allTime) {
      const d = dayjs(e.date)
      if (d.month() + 1 !== month || d.year() !== year) return false
    }
    if (search) {
      const q = search.toLowerCase()
      if (!e.subcategory.toLowerCase().includes(q) && !(e.description || '').toLowerCase().includes(q)) return false
    }
    return true
  }), [expenses, tab, search, month, year, allTime])

  const total = filtered.reduce((a, e) => a + Number(e.amount), 0)

  return (
    <div className="space-y-5 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading font-bold text-2xl md:text-[28px]">
          <span className="gradient-title">Expenses</span> 🧾
        </h1>
        <button onClick={() => setModal({ open: true, editing: null })} className="btn-clay !py-2.5 !px-5 text-sm">
          <Plus size={17} /> Add Expense
        </button>
      </div>

      {/* Total + filters */}
      <div className="grid md:grid-cols-3 gap-4">
        <ClayCard className="relative overflow-hidden p-5 bg-gradient-to-br from-pink-soft to-[#ffd9e8] dark:from-pink/15 dark:to-pink/5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-heading font-medium text-ink/55 dark:text-white/60">
                {allTime ? 'All-Time Expenses' : `Total — ${MONTHS[month - 1]} ${year}`}
              </div>
              <div className="num text-[28px] font-extrabold text-[#ef5f96]">{fmt(total)}</div>
              <div className="text-[11px] opacity-45">{filtered.length} transaction{filtered.length === 1 ? '' : 's'}</div>
            </div>
            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white text-[#ef5f96] shadow-[0_6px_14px_rgba(239,95,150,.25)]">
              <TrendingDown size={22} />
            </span>
          </div>
        </ClayCard>

        <ClayCard hover={false} className="p-4 flex items-center gap-3 md:col-span-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-40" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses…" className="clay-input !pl-10"
            />
          </div>
          <select value={allTime ? 'all' : month} className="clay-input !w-auto"
            onChange={(e) => e.target.value === 'all' ? setAllTime(true) : (setAllTime(false), setMonth(Number(e.target.value)))}>
            <option value="all">All time</option>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          {!allTime && (
            <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="clay-input !w-auto">
              {Array.from({ length: 6 }, (_, i) => dayjs().year() - 4 + i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          )}
        </ClayCard>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 flex-wrap">
        {[['all', { label: 'All', color: '#7c5cfc' }], ...Object.entries(CATEGORY_TYPES)].map(([key, cfg]) => (
          <motion.button
            key={key} whileTap={{ scale: 0.93 }} onClick={() => setTab(key)}
            className="px-5 py-2 rounded-full font-heading font-semibold text-sm transition-all"
            style={
              tab === key
                ? { background: cfg.color, color: '#fff', boxShadow: `0 8px 18px ${cfg.color}55` }
                : { background: 'rgba(0,0,0,.05)' }
            }
          >
            {cfg.label}
          </motion.button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((e) => (
            <motion.div
              key={e.id} layout
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -80, transition: { duration: 0.25 } }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            >
              <div className="clay clay-pressable p-4 flex items-center gap-4">
                <span
                  className="grid place-items-center w-11 h-11 rounded-2xl text-lg shrink-0"
                  style={{ background: CATEGORY_TYPES[e.category]?.soft }}
                >
                  {SUB_EMOJI[e.subcategory] || '💳'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-heading font-semibold text-sm truncate">{e.subcategory}</div>
                  <div className="text-[11px] opacity-45 flex items-center gap-1.5 flex-wrap">
                    <span className="px-1.5 py-0.5 rounded-md font-semibold" style={{ background: CATEGORY_TYPES[e.category]?.soft, color: CATEGORY_TYPES[e.category]?.color }}>
                      {CATEGORY_TYPES[e.category]?.label}
                    </span>
                    <span>{dayjs(e.date).format('DD MMM YYYY')}</span>
                    {e.description && <span className="truncate">· {e.description}</span>}
                  </div>
                </div>
                {e.image && <img src={e.image} alt="" className="w-9 h-9 rounded-lg object-cover hidden sm:block" />}
                <span className="num font-extrabold text-[#ef5f96] shrink-0">-{fmt(e.amount)}</span>
                <div className="flex gap-1.5 shrink-0">
                  <motion.button whileTap={{ scale: 0.85 }} aria-label="Edit"
                    onClick={() => setModal({ open: true, editing: e })}
                    className="grid place-items-center w-8 h-8 rounded-xl bg-purple-soft text-purple dark:bg-purple/20">
                    <Pencil size={14} />
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.85 }} aria-label="Delete"
                    onClick={() => { if (confirm('Delete this expense?')) remove.mutate(e.id) }}
                    className="grid place-items-center w-8 h-8 rounded-xl bg-pink-soft text-[#ef5f96] dark:bg-pink/15">
                    <Trash2 size={14} />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {!filtered.length && (
          <ClayCard className="p-8">
            <Empty emoji="🍃" title="No expenses found" hint="Try changing the filters, or add a new expense" />
          </ClayCard>
        )}
      </div>

      <ExpenseFormModal open={modal.open} editing={modal.editing} onClose={() => setModal({ open: false, editing: null })} />
    </div>
  )
}
