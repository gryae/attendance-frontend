'use client'
import { useAuthStore } from '@/store/auth.store'
import { LogOut, User, Mail, Briefcase, Building2, MapPin, Clock, Shield } from 'lucide-react'

export default function ProfilePage() {
  const { user, logout } = useAuthStore()
  if (!user) return null

  const info = [
    { icon: Mail, label: 'Email', value: user.email },
    { icon: Briefcase, label: 'Jabatan', value: user.position || '–' },
    { icon: Building2, label: 'Departemen', value: user.department || '–' },
    { icon: Clock, label: 'Shift', value: user.shift ? `${user.shift.name} (${user.shift.startTime}–${user.shift.endTime})` : '–' },
    { icon: Shield, label: 'Role', value: user.role.replace('_', ' ') },
    { icon: Building2, label: 'Perusahaan', value: user.company?.name || '–' },
  ]

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Avatar */}
      <div className="card p-6 flex flex-col items-center text-center gap-3">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-field-400 to-field-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-field-500/30">
          {user.fullName?.[0]}
        </div>
        <div>
          <h2 style={{ fontFamily: 'var(--font-barlow)' }} className="text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)]">{user.fullName}</h2>
          <p className="font-mono text-sm text-[var(--text-muted)]">{user.employeeId}</p>
        </div>
      </div>

      {/* Info */}
      <div className="card divide-y divide-[var(--border)]">
        {info.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3 px-4 py-3.5">
            <Icon size={15} className="text-[var(--text-muted)] shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[var(--text-muted)]">{label}</p>
              <p className="text-sm font-medium text-[var(--text-primary)] truncate">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Logout */}
      <button onClick={logout} className="btn-danger w-full justify-center py-3.5 !rounded-xl">
        <LogOut size={16} /> Keluar dari Akun
      </button>
    </div>
  )
}
