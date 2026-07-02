import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useSpring, useTransform } from 'framer-motion'
import { fmt } from '../lib/calc'

// ── Animated count-up number ─────────────────────────────
export function CountUp({ value, format = true, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const spring = useSpring(0, { stiffness: 60, damping: 18 })
  const display = useTransform(spring, (v) => (format ? fmt(Math.round(v)) : Math.round(v).toLocaleString()))
  const [text, setText] = useState(format ? fmt(0) : '0')

  useEffect(() => { if (inView) spring.set(Number(value) || 0) }, [inView, value, spring])
  useEffect(() => display.on('change', setText), [display])

  return <span ref={ref} className={`num ${className}`}>{text}</span>
}

// ── Clay card with entrance + hover lift ────────────────
export function ClayCard({ children, className = '', delay = 0, hover = true, stack = false, ...rest }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={hover ? { y: -5, transition: { duration: 0.2 } } : undefined}
      className={`clay ${stack ? 'paper-stack' : ''} ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

// ── Paper wave (bottom of colored cards) ────────────────
export function PaperWave({ color = 'rgba(255,255,255,0.55)', flip = false, className = '' }) {
  return (
    <svg
      viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden
      className={`absolute left-0 w-full h-10 pointer-events-none ${flip ? 'top-0 rotate-180' : 'bottom-0'} ${className}`}
    >
      <path d="M0,24 C60,44 120,4 200,20 C280,36 330,10 400,26 L400,48 L0,48 Z" fill={color} />
    </svg>
  )
}

// ── Section title ───────────────────────────────────────
export function SectionTitle({ icon: Icon, children, right }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h3 className="flex items-center gap-2.5 font-heading font-semibold text-[15px] md:text-base">
        {Icon && (
          <span className="grid place-items-center w-9 h-9 rounded-2xl bg-purple-soft text-purple dark:bg-purple/20">
            <Icon size={17} strokeWidth={2.4} />
          </span>
        )}
        {children}
      </h3>
      {right}
    </div>
  )
}

// ── Semi-circle budget gauge ────────────────────────────
export function Gauge({ pct = 0, label, color, emoji }) {
  const clamped = Math.min(100, Math.max(0, pct))
  const noData = label === 'No Data'
  const r = 80
  const circ = Math.PI * r
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 112" className="w-full max-w-[250px]">
        <defs>
          <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34c99a" />
            <stop offset="45%" stopColor="#ffd166" />
            <stop offset="75%" stopColor="#ff9e5e" />
            <stop offset="100%" stopColor="#f0607a" />
          </linearGradient>
        </defs>
        <path
          d="M 20 100 A 80 80 0 0 1 180 100" fill="none"
          stroke={noData ? 'rgba(120,120,130,.18)' : 'url(#gaugeGrad)'}
          strokeWidth="18" strokeLinecap="round" opacity={noData ? 1 : 0.25}
        />
        {!noData && (
          <motion.path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none" stroke="url(#gaugeGrad)" strokeWidth="18" strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            whileInView={{ strokeDashoffset: circ - (circ * clamped) / 100 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
          />
        )}
        {!noData && (
          <motion.g
            initial={{ rotate: -90 }}
            whileInView={{ rotate: -90 + (clamped / 100) * 180 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            style={{ originX: '100px', originY: '100px' }}
          >
            <line x1="100" y1="100" x2="100" y2="52" stroke={color} strokeWidth="5" strokeLinecap="round" />
            <circle cx="100" cy="100" r="7" fill={color} />
            <circle cx="100" cy="100" r="2.5" fill="#fff" />
          </motion.g>
        )}
      </svg>
      <div className="mt-1 text-center">
        <div className="num text-3xl font-extrabold" style={{ color }}>{noData ? '—' : `${pct}%`}</div>
        <div className="font-heading font-semibold mt-0.5">
          {noData ? 'No data yet' : label} {emoji}
        </div>
        {noData && <div className="text-xs opacity-45 mt-1">Add a salary for this month to see your budget health</div>}
      </div>
    </div>
  )
}

// ── Empty state ─────────────────────────────────────────
export function Empty({ emoji = '🪷', title, hint }) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="text-5xl mb-3"
      >
        {emoji}
      </motion.div>
      <p className="font-heading font-semibold">{title}</p>
      {hint && <p className="text-sm opacity-50 mt-1">{hint}</p>}
    </div>
  )
}

// ── Animated progress bar ───────────────────────────────
export function Progress({ pct, color = '#7c5cfc', className = '' }) {
  return (
    <div className={`h-2.5 rounded-full bg-black/6 dark:bg-white/10 overflow-hidden ${className}`}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.min(100, pct)}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
    </div>
  )
}

// ── Modal (glass backdrop + clay sheet) ─────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 grid place-items-center p-4 bg-ink/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className="clay w-full max-w-lg max-h-[88vh] overflow-y-auto p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-heading font-bold text-lg mb-5">{title}</h3>
        {children}
      </motion.div>
    </motion.div>
  )
}
