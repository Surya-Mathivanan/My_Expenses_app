import { useRef, useState } from 'react'
import { Moon, Sun, Wallet, User, Cloud, CloudOff, Download, Upload, Trash2, Coins, Camera, X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { motion } from 'framer-motion'
import { useSettings, useSaveSettings, useResetData } from '../hooks/useData'
import { exportBackup, restoreBackup, uploadAvatar, deleteAvatar } from '../lib/storage'
import { isSupabaseConfigured } from '../lib/supabase'
import { CURRENCIES, APP_NAME, USER_NAME, DEFAULT_CURRENCY, DEFAULT_BUDGET } from '../lib/constants'
import { ClayCard, SectionTitle } from '../components/ui'
import { useQueryClient } from '@tanstack/react-query'

function Row({ icon: Icon, title, sub, children }) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-black/5 dark:border-white/8 last:border-0">
      <span className="grid place-items-center w-10 h-10 rounded-2xl bg-purple-soft text-purple dark:bg-purple/20 shrink-0">
        <Icon size={18} />
      </span>
      <div className="flex-1 min-w-0">
        <div className="font-heading font-semibold text-sm">{title}</div>
        {sub && <div className="text-xs opacity-45">{sub}</div>}
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const { data: settings } = useSettings()
  const save = useSaveSettings()
  const reset = useResetData()
  const qc = useQueryClient()
  const fileRef = useRef(null)
  const photoRef = useRef(null)
  const dark = settings?.theme === 'dark'
  const [avatarUploading, setAvatarUploading] = useState(false)

  const update = (patch) => save.mutate(patch)

  const onBackup = async () => {
    const data = await exportBackup()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `salary-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    toast.success('Backup downloaded')
  }

  const onRestore = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (!data.salaries && !data.expenses) throw new Error('Not a valid backup file')
      if (!confirm('Restoring replaces ALL current data. Continue?')) return
      await restoreBackup(data)
      qc.invalidateQueries()
      toast.success('Backup restored 🎉')
    } catch (err) {
      toast.error(err.message || 'Restore failed')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-6 pt-2 max-w-2xl">
      <h1 className="font-heading font-bold text-2xl md:text-[28px]">
        <span className="gradient-title">Settings</span> ⚙️
      </h1>

      <ClayCard hover={false} className="p-6" key={settings ? `${settings.profile_name}-${settings.currency}-${settings.monthly_budget}` : 'loading'}>
        <SectionTitle
          icon={User}
          right={
            <button
              onClick={() => {
                update({ profile_name: USER_NAME, currency: DEFAULT_CURRENCY, monthly_budget: DEFAULT_BUDGET })
                toast.success(`Defaults applied — ${USER_NAME} · ${DEFAULT_CURRENCY} · ${DEFAULT_BUDGET.toLocaleString()}`)
              }}
              className="btn-ghost text-xs !py-2 !px-3"
              title={`From .env: ${APP_NAME} · ${USER_NAME} · ${DEFAULT_CURRENCY} · budget ${DEFAULT_BUDGET}`}
            >
              ✨ Apply .env defaults
            </button>
          }
        >
          Profile & Preferences
        </SectionTitle>

        <Row icon={Camera} title="Profile Photo" sub="Stored in Supabase Storage · shown in sidebar & dashboard">
          <div className="flex items-center gap-3">
            {settings?.avatar ? (
              <div className="relative">
                <img
                  src={settings.avatar}
                  alt="profile"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-purple/40 shadow-[0_6px_14px_rgba(124,92,252,.3)]"
                />
                <button
                  onClick={async () => {
                    update({ avatar: null })
                    await deleteAvatar()
                    toast.success('Photo removed')
                  }}
                  aria-label="Remove photo"
                  className="absolute -top-1.5 -right-1.5 grid place-items-center w-5 h-5 rounded-full bg-[#f0607a] text-white"
                >
                  <X size={11} />
                </button>
              </div>
            ) : (
              <div className="grid place-items-center w-12 h-12 rounded-full bg-pink-soft dark:bg-pink/20 text-lg">
                {avatarUploading ? <Loader2 size={20} className="animate-spin text-purple" /> : '🧑‍💻'}
              </div>
            )}
            <button
              disabled={avatarUploading}
              onClick={() => photoRef.current?.click()}
              className="btn-ghost text-sm !py-2 disabled:opacity-50"
            >
              {avatarUploading ? 'Uploading…' : settings?.avatar ? 'Change' : 'Upload'}
            </button>
            <input
              ref={photoRef} type="file" accept="image/*" className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setAvatarUploading(true)
                try {
                  const { url } = await uploadAvatar(file)
                  update({ avatar: url })
                  toast.success('Photo updated 📸')
                } catch (err) {
                  toast.error(err.message || 'Upload failed')
                } finally {
                  setAvatarUploading(false)
                  e.target.value = ''
                }
              }}
            />
          </div>
        </Row>

        <Row icon={User} title="Your Name" sub="Shown on the dashboard greeting">
          <input
            className="clay-input !w-36 text-sm" defaultValue={settings?.profile_name || ''}
            onBlur={(e) => e.target.value && update({ profile_name: e.target.value })}
          />
        </Row>

        <Row icon={dark ? Moon : Sun} title="Dark Mode" sub="Switch between light and dark paper">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => update({ theme: dark ? 'light' : 'dark' })}
            className={`relative w-14 h-8 rounded-full transition-colors ${dark ? 'bg-purple' : 'bg-black/15'}`}
            aria-label="Toggle dark mode"
          >
            <motion.span
              layout transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-1 w-6 h-6 rounded-full bg-white shadow grid place-items-center text-[11px]"
              style={{ left: dark ? 'calc(100% - 28px)' : 4 }}
            >
              {dark ? '🌙' : '☀️'}
            </motion.span>
          </motion.button>
        </Row>

        <Row icon={Coins} title="Currency" sub="Used everywhere across the app">
          <select
            className="clay-input !w-28 text-sm" value={settings?.currency || 'INR'}
            onChange={(e) => update({ currency: e.target.value })}
          >
            {Object.keys(CURRENCIES).map((c) => <option key={c}>{c}</option>)}
          </select>
        </Row>

        <Row icon={Wallet} title="Monthly Budget" sub="Alerts trigger when you cross this">
          <input
            type="number" className="clay-input !w-36 text-sm" defaultValue={settings?.monthly_budget || 0}
            onBlur={(e) => update({ monthly_budget: Number(e.target.value) || 0 })}
          />
        </Row>
      </ClayCard>

      <ClayCard hover={false} className="p-6">
        <SectionTitle icon={isSupabaseConfigured ? Cloud : CloudOff}>Data & Sync</SectionTitle>

        <Row
          icon={isSupabaseConfigured ? Cloud : CloudOff}
          title={isSupabaseConfigured ? 'Supabase Connected' : 'Local Mode'}
          sub={isSupabaseConfigured
            ? 'Data syncs to your Supabase project'
            : 'Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to .env, then run supabase-schema.sql'}
        >
          <span
            className="px-3 py-1.5 rounded-full text-xs font-heading font-bold"
            style={isSupabaseConfigured
              ? { background: '#8fe3cf44', color: '#0e8f6b' }
              : { background: '#ffd16640', color: '#a67506' }}
          >
            {isSupabaseConfigured ? 'SYNCED' : 'OFFLINE'}
          </span>
        </Row>

        <Row icon={Download} title="Backup" sub="Download all data as JSON">
          <button onClick={onBackup} className="btn-ghost text-sm !py-2">Download</button>
        </Row>

        <Row icon={Upload} title="Restore" sub="Import a previous backup (replaces data)">
          <button onClick={() => fileRef.current?.click()} className="btn-ghost text-sm !py-2">Choose file</button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={onRestore} />
        </Row>

        <Row icon={Trash2} title="Reset Data" sub="Permanently delete all salaries & expenses">
          <button
            onClick={() => { if (confirm('Delete ALL data? This cannot be undone.')) reset.mutate() }}
            className="px-4 py-2 rounded-xl text-sm font-heading font-bold bg-[#f0607a1d] text-[#f0607a] hover:bg-[#f0607a2e] transition-colors"
          >
            Reset
          </button>
        </Row>
      </ClayCard>

      <p className="text-center text-xs opacity-35 pb-4">Salary Tracker · Handcrafted with 💜 paper & clay</p>
    </div>
  )
}
