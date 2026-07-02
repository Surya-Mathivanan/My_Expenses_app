import { useState } from 'react'
import { useForm } from 'react-hook-form'
import dayjs from 'dayjs'
import { motion } from 'framer-motion'
import { Wallet, Pencil, Trash2, Gift, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSalaries, useSaveSalary, useDeleteSalary } from '../hooks/useData'
import { MONTHS } from '../lib/constants'
import { fmt, totalSalary } from '../lib/calc'
import { ClayCard, SectionTitle, Empty, PaperWave } from '../components/ui'

export default function Salary() {
  const { data: salaries = [] } = useSalaries()
  const save = useSaveSalary()
  const remove = useDeleteSalary()
  const [editing, setEditing] = useState(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { month: dayjs().month() + 1, year: dayjs().year(), salary: '', bonus: '', notes: '' },
  })

  const startEdit = (row) => {
    setEditing(row)
    reset({ month: row.month, year: row.year, salary: row.salary, bonus: row.bonus, notes: row.notes })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEdit = () => {
    setEditing(null)
    reset({ month: dayjs().month() + 1, year: dayjs().year(), salary: '', bonus: '', notes: '' })
  }

  const onSubmit = (data) => {
    const entry = {
      ...(editing ? { id: editing.id } : {}),
      month: Number(data.month), year: Number(data.year),
      salary: Number(data.salary), bonus: Number(data.bonus) || 0,
      notes: data.notes || '',
    }
    const dupe = salaries.find((s) => s.month === entry.month && s.year === entry.year && s.id !== editing?.id)
    if (dupe) return toast.error(`${MONTHS[entry.month - 1]} ${entry.year} already has a salary entry`)
    save.mutate(entry, { onSuccess: cancelEdit })
  }

  const sorted = [...salaries].sort((a, b) => (b.year - a.year) || (b.month - a.month))

  return (
    <div className="space-y-6 pt-2">
      <h1 className="font-heading font-bold text-2xl md:text-[28px]">
        <span className="gradient-title">Salary</span> 💼
      </h1>

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        {/* Form */}
        <ClayCard stack hover={false} className="p-6 md:p-7 lg:col-span-2 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-purple-soft to-transparent dark:from-purple/15 pointer-events-none" />
          <PaperWave color="rgba(184,156,255,.18)" flip />
          <div className="relative">
            <SectionTitle icon={Wallet}>{editing ? 'Edit Monthly Salary' : 'Add Monthly Salary'}</SectionTitle>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Month</label>
                  <select className="clay-input" {...register('month')}>
                    {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Year</label>
                  <select className="clay-input" {...register('year')}>
                    {Array.from({ length: 8 }, (_, i) => dayjs().year() - 5 + i).map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Salary Amount</label>
                <input
                  type="number" min="0" step="0.01" placeholder="50,000" className="clay-input"
                  {...register('salary', { required: 'Salary is required', min: { value: 1, message: 'Must be > 0' } })}
                />
                {errors.salary && <p className="text-xs text-[#f0607a] mt-1">{errors.salary.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Bonus (Optional)</label>
                <input type="number" min="0" step="0.01" placeholder="0" className="clay-input" {...register('bonus')} />
              </div>
              <div>
                <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Notes (Optional)</label>
                <textarea rows={2} placeholder="Enter notes…" className="clay-input resize-none" {...register('notes')} />
              </div>
              <div className="flex gap-3 pt-1">
                {editing && <button type="button" onClick={cancelEdit} className="btn-ghost flex-1">Cancel</button>}
                <button type="submit" disabled={save.isPending} className="btn-clay flex-1">
                  {save.isPending ? 'Saving…' : editing ? 'Update Salary' : 'Save Salary'} <Send size={16} />
                </button>
              </div>
              <p className="text-[11px] opacity-40 text-center">Only one salary entry is allowed per month.</p>
            </form>
          </div>
        </ClayCard>

        {/* History */}
        <div className="lg:col-span-3 space-y-3">
          <h3 className="font-heading font-semibold px-1">Salary History</h3>
          {sorted.length === 0 && (
            <ClayCard className="p-6"><Empty emoji="💸" title="No salary entries yet" hint="Add your first month on the left" /></ClayCard>
          )}
          {sorted.map((row, i) => (
            <ClayCard key={row.id} delay={Math.min(i * 0.05, 0.3)} className="p-4 md:p-5 flex items-center gap-4">
              <div className="grid place-items-center w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-soft to-pink-soft dark:from-purple/20 dark:to-pink/15 shrink-0">
                <span className="font-heading font-bold text-purple text-xs text-center leading-tight">
                  {MONTHS[row.month - 1].slice(0, 3)}<br />{String(row.year).slice(2)}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-heading font-semibold">{MONTHS[row.month - 1]} {row.year}</div>
                <div className="text-xs opacity-50 flex items-center gap-2 flex-wrap">
                  {row.bonus > 0 && <span className="inline-flex items-center gap-1 text-[#e3a008]"><Gift size={12} /> Bonus {fmt(row.bonus)}</span>}
                  {row.notes && <span className="truncate">{row.notes}</span>}
                </div>
              </div>
              <div className="num text-lg md:text-xl font-extrabold text-purple shrink-0">{fmt(totalSalary(row))}</div>
              <div className="flex gap-1.5 shrink-0">
                <motion.button whileTap={{ scale: 0.85 }} onClick={() => startEdit(row)} aria-label="Edit"
                  className="grid place-items-center w-9 h-9 rounded-xl bg-purple-soft text-purple dark:bg-purple/20 hover:brightness-95">
                  <Pencil size={15} />
                </motion.button>
                <motion.button whileTap={{ scale: 0.85 }} aria-label="Delete"
                  onClick={() => { if (confirm(`Delete salary for ${MONTHS[row.month - 1]} ${row.year}?`)) remove.mutate(row.id) }}
                  className="grid place-items-center w-9 h-9 rounded-xl bg-pink-soft text-[#ef5f96] dark:bg-pink/15 hover:brightness-95">
                  <Trash2 size={15} />
                </motion.button>
              </div>
            </ClayCard>
          ))}
        </div>
      </div>
    </div>
  )
}
