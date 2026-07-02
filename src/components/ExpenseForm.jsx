import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import dayjs from 'dayjs'
import { ImagePlus, X, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Modal } from './ui'
import { CATEGORY_TYPES } from '../lib/constants'
import { useSaveExpense } from '../hooks/useData'

export default function ExpenseFormModal({ open, onClose, editing = null }) {
  const save = useSaveExpense()
  const [category, setCategory] = useState('personal')
  const [image, setImage] = useState(null)
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'))
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  useEffect(() => {
    if (open) {
      const cat = editing?.category || 'personal'
      const d = editing?.date || dayjs().format('YYYY-MM-DD')
      setCategory(cat)
      setImage(editing?.image || null)
      setDate(d)
      reset({
        subcategory: editing?.subcategory || CATEGORY_TYPES[cat].subcategories[0],
        amount: editing?.amount || '',
        date: d,
        description: editing?.description || '',
      })
    }
  }, [open, editing, reset])

  const onPickImage = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 800 * 1024) return alert('Image too large — keep it under 800 KB')
    const reader = new FileReader()
    reader.onload = () => setImage(reader.result)
    reader.readAsDataURL(file)
  }

  const onSubmit = (data) => {
    save.mutate(
      { ...(editing || {}), ...data, amount: Number(data.amount), category, image, date },
      { onSuccess: onClose }
    )
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Expense ✏️' : 'Add Expense 🧾'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

        {/* Category Type */}
        <div>
          <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Category Type</label>
          <div className="flex gap-2">
            {Object.entries(CATEGORY_TYPES).map(([key, cfg]) => (
              <motion.button
                key={key} type="button" whileTap={{ scale: 0.93 }}
                onClick={() => setCategory(key)}
                className="flex-1 py-2.5 rounded-2xl font-heading font-semibold text-sm transition-all"
                style={
                  category === key
                    ? { background: cfg.color, color: '#fff', boxShadow: `0 6px 16px ${cfg.color}66` }
                    : { background: 'rgba(128,128,128,.12)', color: 'inherit' }
                }
              >
                {cfg.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Subcategory Pills */}
        <SubcategoryField
          key={category}
          category={category}
          defaultValue={editing?.subcategory}
          register={register}
          setValue={setValue}
          errors={errors}
        />

        {/* Amount + Date */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Amount</label>
            <input
              type="number" step="0.01" min="0" placeholder="1,250" className="clay-input"
              {...register('amount', { required: 'Required', min: { value: 1, message: 'Must be > 0' } })}
            />
            {errors.amount && <p className="text-xs text-[#f0607a] mt-1">{errors.amount.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Date</label>
            <DatePicker
              value={date}
              onChange={(d) => { setDate(d); setValue('date', d) }}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Description (Optional)</label>
          <input placeholder="Lunch with friends…" className="clay-input" {...register('description')} />
        </div>

        {/* Image */}
        <div>
          <label className="block text-xs font-heading font-semibold opacity-60 mb-2">Receipt Image (Optional)</label>
          {image ? (
            <div className="relative inline-block">
              <img src={image} alt="receipt" className="h-24 rounded-2xl object-cover" />
              <button
                type="button" onClick={() => setImage(null)}
                className="absolute -top-2 -right-2 grid place-items-center w-6 h-6 rounded-full bg-[#f0607a] text-white"
              >
                <X size={13} />
              </button>
            </div>
          ) : (
            <label className="flex items-center gap-2 cursor-pointer clay-input w-fit !py-2.5 opacity-70 hover:opacity-100">
              <ImagePlus size={17} /> <span className="text-sm">Upload image</span>
              <input type="file" accept="image/*" className="hidden" onChange={onPickImage} />
            </label>
          )}
        </div>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button type="submit" disabled={save.isPending} className="btn-clay flex-1">
            {save.isPending ? 'Saving…' : 'Save Expense ✓'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── SubcategoryField — pill/chip buttons, no native select ──────────────────
function SubcategoryField({ category, defaultValue, register, setValue, errors }) {
  const subs = CATEGORY_TYPES[category].subcategories
  const cfg  = CATEGORY_TYPES[category]

  const isCustom = defaultValue && !subs.includes(defaultValue)
  const allOpts  = subs.includes('Others') ? subs : [...subs, 'Others']
  const [selected, setSelected]   = useState(isCustom ? 'Others' : (defaultValue || subs[0]))
  const [customVal, setCustomVal] = useState(isCustom ? defaultValue : '')

  const showCustom = selected === 'Others'
  const finalValue = showCustom ? customVal : selected

  // Sync with react-hook-form whenever selection changes
  useEffect(() => {
    setValue('subcategory', finalValue, { shouldValidate: false })
  }, [finalValue, setValue])

  return (
    <div className="space-y-2">
      <label className="block text-xs font-heading font-semibold opacity-60">Category</label>

      {/* Pill grid */}
      <div className="flex flex-wrap gap-2">
        {allOpts.map((s) => {
          const active = selected === s
          return (
            <motion.button
              key={s} type="button" whileTap={{ scale: 0.9 }}
              onClick={() => { setSelected(s); if (s !== 'Others') setCustomVal('') }}
              className="px-3 py-1.5 rounded-full font-heading font-semibold text-[13px] transition-all"
              style={
                active
                  ? { background: cfg.color, color: '#fff', boxShadow: `0 4px 12px ${cfg.color}55` }
                  : { background: 'rgba(128,128,128,.13)', color: 'inherit', opacity: 0.85 }
              }
            >
              {s}
            </motion.button>
          )
        })}
      </div>

      {/* Hidden field react-hook-form reads */}
      <input
        type="hidden"
        {...register('subcategory', {
          required: 'Category is required',
          validate: (v) => (showCustom && !v?.trim()) ? 'Please enter a name' : true,
        })}
      />

      {/* Custom name input for "Others" */}
      <AnimatePresence>
        {showCustom && (
          <motion.div
            key="custom-input"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <input
              autoFocus
              className="clay-input mt-1"
              placeholder="e.g. Gym, Car repair, Birthday gift…"
              value={customVal}
              onChange={(e) => setCustomVal(e.target.value)}
              style={{ borderColor: cfg.color + '80' }}
            />
            {errors.subcategory && (
              <p className="text-xs text-[#f0607a] mt-1">{errors.subcategory.message}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Custom Calendar Date Picker ──────────────────────────────────────────────
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const CAL_W = 276   // calendar popup width
const CAL_H = 310   // approx popup height

function DatePicker({ value, onChange }) {
  const [open, setOpen]     = useState(false)
  const [view, setView]     = useState(() => value ? dayjs(value) : dayjs())
  const [pos, setPos]       = useState({ top: 0, left: 0 })
  const btnRef              = useRef(null)
  const popRef              = useRef(null)
  const selected            = value ? dayjs(value) : null

  // ── Close on outside click ─────────────────────────────
  useEffect(() => {
    const h = (e) => {
      if (
        btnRef.current  && !btnRef.current.contains(e.target) &&
        popRef.current  && !popRef.current.contains(e.target)
      ) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  // ── Sync view when value changes externally ────────────
  useEffect(() => { if (value) setView(dayjs(value)) }, [value])

  // ── Open: measure button → compute fixed position ──────
  const openCalendar = () => {
    if (btnRef.current) {
      const r   = btnRef.current.getBoundingClientRect()
      const vw  = window.innerWidth
      const vh  = window.innerHeight
      // Prefer below, flip above if not enough room
      const top = (vh - r.bottom) >= CAL_H + 8
        ? r.bottom + 4
        : Math.max(8, r.top - CAL_H - 4)
      // Clamp horizontally so it never goes off-screen
      const left = Math.max(8, Math.min(r.left, vw - CAL_W - 8))
      setPos({ top, left })
    }
    setOpen((o) => !o)
  }

  // ── Day grid ───────────────────────────────────────────
  const startDow    = view.startOf('month').day()
  const daysInMonth = view.daysInMonth()
  const cells = Array(startDow).fill(null).concat(
    Array.from({ length: daysInMonth }, (_, i) => i + 1)
  )

  const pick = (d) => {
    onChange(view.date(d).format('YYYY-MM-DD'))
    setOpen(false)
  }

  return (
    <>
      {/* Trigger */}
      <button
        ref={btnRef}
        type="button"
        onClick={openCalendar}
        className="clay-input flex items-center gap-2 cursor-pointer text-left w-full"
      >
        <CalendarDays size={15} className="text-purple shrink-0" />
        <span className="font-heading font-semibold text-sm">
          {selected ? selected.format('DD MMM YYYY') : 'Pick date'}
        </span>
      </button>

      {/* Calendar — rendered via fixed, outside any overflow container */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={popRef}
            key="cal"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: CAL_W, zIndex: 9999 }}
            className="clay p-4 shadow-[0_20px_60px_rgba(0,0,0,.28)]"
          >
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => setView((v) => v.subtract(1, 'month'))}
                className="grid place-items-center w-8 h-8 rounded-xl"
                style={{ background: 'rgba(124,92,252,.12)', color: '#7c5cfc' }}
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-heading font-bold text-sm">{view.format('MMMM YYYY')}</span>
              <button
                type="button"
                onClick={() => setView((v) => v.add(1, 'month'))}
                className="grid place-items-center w-8 h-8 rounded-xl"
                style={{ background: 'rgba(124,92,252,.12)', color: '#7c5cfc' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Day-of-week header */}
            <div className="grid grid-cols-7 mb-1">
              {DOW.map((d) => (
                <div key={d} className="text-center text-[11px] font-heading font-bold opacity-40 pb-1">{d}</div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-0.5">
              {cells.map((d, i) => {
                if (!d) return <div key={`e${i}`} />
                const str      = view.date(d).format('YYYY-MM-DD')
                const isActive = selected && selected.format('YYYY-MM-DD') === str
                const isToday  = dayjs().format('YYYY-MM-DD') === str
                return (
                  <motion.button
                    key={d} type="button" whileTap={{ scale: 0.85 }}
                    onClick={() => pick(d)}
                    className="aspect-square flex items-center justify-center rounded-xl text-[13px] font-heading font-semibold transition-all"
                    style={
                      isActive
                        ? { background: '#7c5cfc', color: '#fff', boxShadow: '0 4px 10px rgba(124,92,252,.45)' }
                        : isToday
                        ? { background: 'rgba(124,92,252,.15)', color: '#7c5cfc' }
                        : {}
                    }
                  >
                    {d}
                  </motion.button>
                )
              })}
            </div>

            {/* Today shortcut */}
            <button
              type="button"
              onClick={() => { onChange(dayjs().format('YYYY-MM-DD')); setOpen(false) }}
              className="mt-3 w-full py-1.5 rounded-xl text-xs font-heading font-bold transition-colors"
              style={{ background: 'rgba(124,92,252,.1)', color: '#7c5cfc' }}
            >
              Today
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

