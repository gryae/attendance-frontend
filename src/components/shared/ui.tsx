'use client'
import { useTheme } from 'next-themes'
import { Sun, Moon } from 'lucide-react'
import { clsx } from 'clsx'

// ── ThemeToggle ──────────────────────────────────────────
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className={clsx(
        'w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-105',
        'border',
        className
      )}
      style={{ background:'var(--bg)', borderColor:'var(--border)', color:'var(--text-muted)' }}
      title="Toggle theme"
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

// ── Badge ────────────────────────────────────────────────
const badgeMap: Record<string, string> = {
  PRESENT:   'bg-emerald-500/15 text-emerald-500',
  LATE:      'bg-amber-500/15 text-amber-500',
  ABSENT:    'bg-red-500/15 text-red-500',
  ON_LEAVE:  'bg-blue-500/15 text-blue-500',
  HALF_DAY:  'bg-purple-500/15 text-purple-500',
  PENDING:   'bg-amber-500/15 text-amber-500',
  APPROVED:  'bg-emerald-500/15 text-emerald-500',
  REJECTED:  'bg-red-500/15 text-red-500',
  SICK:      'bg-red-500/15 text-red-500',
  ANNUAL:    'bg-blue-500/15 text-blue-500',
  EMERGENCY: 'bg-orange-500/15 text-orange-500',
}

export function StatusBadge({ status }: { status?: string | null }) {
  const safeStatus = status || 'UNKNOWN'
  const label = safeStatus.replace(/_/g, ' ')

  return (
    <span className={clsx('badge', badgeMap[safeStatus] || 'bg-gray-500/15 text-gray-400')}>
      {label}
    </span>
  )
}

// ── Avatar ───────────────────────────────────────────────
export function Avatar({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  const colors = ['#13ba9a','#3b82f6','#8b5cf6','#f59e0b','#ef4444','#ec4899']
  const color = colors[name.charCodeAt(0) % colors.length]

  if (src) return (
    <img src={src} alt={name} width={size} height={size}
      style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />
  )

  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-display)', fontWeight: 700,
      fontSize: size * 0.38, color: '#fff', flexShrink: 0 }}>
      {initials}
    </div>
  )
}

// ── Spinner ──────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      className="animate-spin" style={{ color: 'var(--brand)' }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity=".2" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

// ── Skeleton ─────────────────────────────────────────────
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('animate-pulse rounded-xl', className)}
      style={{ background: 'var(--border)' }} />
  )
}

// ── Empty state ──────────────────────────────────────────
export function EmptyState({ icon, title, desc }: { icon: React.ReactNode; title: string; desc?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
        style={{ background: 'var(--brand-dim)', color: 'var(--brand)' }}>
        {icon}
      </div>
      <p className="font-semibold" style={{ fontFamily:'var(--font-display)', color:'var(--text)' }}>{title}</p>
      {desc && <p className="text-sm max-w-xs" style={{ color:'var(--text-muted)' }}>{desc}</p>}
    </div>
  )
}
