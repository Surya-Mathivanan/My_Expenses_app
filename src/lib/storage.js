// Unified data layer: Supabase when configured, localStorage otherwise.
import dayjs from 'dayjs'
import { supabase, isSupabaseConfigured } from './supabase'

const AVATAR_BUCKET = 'avatars'
const AVATAR_FILE = 'profile/avatar.jpg'
import { DEFAULT_BUDGET, DEFAULT_CURRENCY, USER_NAME } from './constants'

const LS = {
  salaries: 'st_salaries',
  expenses: 'st_expenses',
  settings: 'st_settings',
  seeded: 'st_seeded_v1',
}

const uid = () => crypto.randomUUID()
const read = (k, fb) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb }
}
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v))

const DEFAULT_SETTINGS = {
  id: 1,
  monthly_budget: DEFAULT_BUDGET,
  currency: DEFAULT_CURRENCY,
  theme: 'light',
  profile_name: USER_NAME,
}

// ── Demo seed (local mode only, first run) ──────────────
function seedDemo() {
  if (localStorage.getItem(LS.seeded)) return
  const now = dayjs()
  const year = now.year()
  const salaries = []
  const expenses = []
  const salBase = [42000, 45000, 45000, 48000, 48000, 50000]
  const subs = [
    ['personal', 'Food & Dining', [900, 1600]],
    ['personal', 'Petrol', [500, 1100]],
    ['personal', 'Shopping', [1200, 3200]],
    ['personal', 'Entertainment', [400, 1500]],
    ['mom', 'Home Expenses', [1500, 2600]],
    ['mom', 'Groceries', [1200, 2400]],
    ['mom', 'Medicine', [400, 900]],
    ['others', 'Friends', [300, 1200]],
    ['others', 'Investment', [1500, 3000]],
  ]
  for (let i = 5; i >= 0; i--) {
    const d = now.subtract(i, 'month')
    const m = d.month() + 1
    const y = d.year()
    salaries.push({
      id: uid(), month: m, year: y,
      salary: salBase[5 - i] ?? 45000,
      bonus: i === 2 ? 5000 : 0,
      notes: '', created_at: d.toISOString(),
    })
    const count = 6 + Math.floor(Math.random() * 4)
    for (let j = 0; j < count; j++) {
      const [cat, sub, [lo, hi]] = subs[Math.floor(Math.random() * subs.length)]
      const day = 1 + Math.floor(Math.random() * Math.min(d.daysInMonth(), i === 0 ? now.date() : d.daysInMonth()))
      expenses.push({
        id: uid(), category: cat, subcategory: sub,
        amount: Math.round((lo + Math.random() * (hi - lo)) / 50) * 50,
        description: '', image: null,
        date: dayjs(`${y}-${m}-${day}`).format('YYYY-MM-DD'),
        created_at: d.toISOString(),
      })
    }
  }
  write(LS.salaries, salaries)
  write(LS.expenses, expenses)
  write(LS.settings, DEFAULT_SETTINGS)
  localStorage.setItem(LS.seeded, '1')
}

if (!isSupabaseConfigured) seedDemo()

// ── Salaries ────────────────────────────────────────────
export async function listSalaries() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('salary').select('*').order('year').order('month')
    if (error) throw error
    return data
  }
  return read(LS.salaries, [])
}

export async function saveSalary(entry) {
  if (isSupabaseConfigured) {
    const payload = { month: entry.month, year: entry.year, salary: entry.salary, bonus: entry.bonus || 0, notes: entry.notes || '' }
    const q = entry.id
      ? supabase.from('salary').update(payload).eq('id', entry.id)
      : supabase.from('salary').insert(payload)
    const { error } = await q
    if (error) throw error
    return
  }
  const rows = read(LS.salaries, [])
  const dupe = rows.find((r) => r.month === entry.month && r.year === entry.year && r.id !== entry.id)
  if (dupe) throw new Error('A salary entry already exists for this month')
  if (entry.id) {
    write(LS.salaries, rows.map((r) => (r.id === entry.id ? { ...r, ...entry } : r)))
  } else {
    write(LS.salaries, [...rows, { ...entry, id: uid(), created_at: new Date().toISOString() }])
  }
}

export async function deleteSalary(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('salary').delete().eq('id', id)
    if (error) throw error
    return
  }
  write(LS.salaries, read(LS.salaries, []).filter((r) => r.id !== id))
}

// ── Expenses ────────────────────────────────────────────
export async function listExpenses() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from('expenses').select('*').order('date', { ascending: false })
    if (error) throw error
    return data
  }
  return [...read(LS.expenses, [])].sort((a, b) => b.date.localeCompare(a.date))
}

export async function saveExpense(entry) {
  if (isSupabaseConfigured) {
    const payload = {
      category: entry.category, subcategory: entry.subcategory,
      amount: entry.amount, description: entry.description || '',
      date: entry.date, image: entry.image || null,
    }
    const q = entry.id
      ? supabase.from('expenses').update(payload).eq('id', entry.id)
      : supabase.from('expenses').insert(payload)
    const { error } = await q
    if (error) throw error
    return
  }
  const rows = read(LS.expenses, [])
  if (entry.id) {
    write(LS.expenses, rows.map((r) => (r.id === entry.id ? { ...r, ...entry } : r)))
  } else {
    write(LS.expenses, [...rows, { ...entry, id: uid(), created_at: new Date().toISOString() }])
  }
}

export async function deleteExpense(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    if (error) throw error
    return
  }
  write(LS.expenses, read(LS.expenses, []).filter((r) => r.id !== id))
}

// ── Settings ────────────────────────────────────────────
export async function getSettings() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('settings').select('*').eq('id', 1).maybeSingle()
      if (error) throw error
      return { ...DEFAULT_SETTINGS, ...read(LS.settings, {}), ...(data || {}) }
    } catch {
      // settings table missing or unreachable — preferences still work locally
      return { ...DEFAULT_SETTINGS, ...read(LS.settings, {}) }
    }
  }
  return { ...DEFAULT_SETTINGS, ...read(LS.settings, {}) }
}

export async function saveSettings(patch) {
  // always persist locally so theme/currency work even if Supabase isn't ready
  write(LS.settings, { ...read(LS.settings, DEFAULT_SETTINGS), ...patch })
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('settings').upsert({ id: 1, ...patch })
      if (error) throw error
    } catch {
      // table missing — local copy already saved; schema SQL will enable sync
    }
  }
}

// ── Avatar upload ────────────────────────────────────────
// Returns: { url: string } on success, throws on error.
// In local mode: converts file to base64 and saves directly in settings.
export async function uploadAvatar(file) {
  if (isSupabaseConfigured) {
    // NOTE: Creating buckets requires service-role privileges which are never
    // exposed in the browser. The 'avatars' bucket must be created once via
    // the Supabase SQL Editor (see supabase-schema.sql).

    // Resize client-side to 256×256 JPEG blob before upload
    const blob = await resizeToBlob(file, 256)
    const { error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(AVATAR_FILE, blob, { upsert: true, contentType: 'image/jpeg' })

    if (error) {
      // Give the user an actionable message for the most common failure
      if (error.message?.toLowerCase().includes('bucket') || error.statusCode === 400 || error.statusCode === 404) {
        throw new Error(
          'Storage bucket "avatars" not found.\n\n' +
          'Fix: Go to Supabase → SQL Editor → paste and run the Storage section from supabase-schema.sql'
        )
      }
      throw error
    }

    const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(AVATAR_FILE)
    // Bust cache so the new image is always fetched
    return { url: `${data.publicUrl}?t=${Date.now()}` }
  }
  // Local mode — base64 fallback
  const url = await resizeToDataURL(file, 256)
  return { url }
}

export async function deleteAvatar() {
  if (isSupabaseConfigured) {
    await supabase.storage.from(AVATAR_BUCKET).remove([AVATAR_FILE])
  }
}

function resizeToBlob(file, size) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const ctx = canvas.getContext('2d')
      const side = Math.min(img.width, img.height)
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      canvas.toBlob((b) => b ? resolve(b) : reject(new Error('Canvas conversion failed')), 'image/jpeg', 0.88)
    }
    img.onerror = () => reject(new Error('Could not read image'))
    img.src = URL.createObjectURL(file)
  })
}

function resizeToDataURL(file, size) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const ctx = canvas.getContext('2d')
      const side = Math.min(img.width, img.height)
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      resolve(canvas.toDataURL('image/jpeg', 0.88))
    }
    img.onerror = () => reject(new Error('Could not read image'))
    img.src = URL.createObjectURL(file)
  })
}

// ── Backup / restore / reset ────────────────────────────
export async function exportBackup() {
  const [salaries, expenses, settings] = await Promise.all([listSalaries(), listExpenses(), getSettings()])
  return { exported_at: new Date().toISOString(), salaries, expenses, settings }
}

export async function restoreBackup(data) {
  if (isSupabaseConfigured) {
    await supabase.from('salary').delete().neq('year', -1)
    await supabase.from('expenses').delete().neq('amount', -1)
    if (data.salaries?.length) await supabase.from('salary').insert(data.salaries.map(({ id, ...r }) => r))
    if (data.expenses?.length) await supabase.from('expenses').insert(data.expenses.map(({ id, ...r }) => r))
    if (data.settings) await supabase.from('settings').upsert({ ...data.settings, id: 1 })
    return
  }
  write(LS.salaries, data.salaries || [])
  write(LS.expenses, data.expenses || [])
  if (data.settings) write(LS.settings, data.settings)
}

export async function resetAllData() {
  if (isSupabaseConfigured) {
    await supabase.from('salary').delete().neq('year', -1)
    await supabase.from('expenses').delete().neq('amount', -1)
    return
  }
  write(LS.salaries, [])
  write(LS.expenses, [])
  localStorage.setItem(LS.seeded, '1')
}
