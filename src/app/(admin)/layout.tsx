'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { MapPin, LayoutDashboard, Users, FileText, LogOut, Menu, X, Bell, Map } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/lib/api'
import { ThemeToggle, Avatar } from '@/components/shared/ui'
import { useRealtimeAttendance } from '@/hooks/useRealtime'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const navItems = [
  { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/leaves',    icon: FileText,         label: 'Cuti'       },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { connected, lastEvent, onlineCount } = useRealtimeAttendance()

  useEffect(() => {
    if (!token) { router.replace('/auth/login'); return }
    if (user?.role === 'EMPLOYEE') router.replace('/employee/checkin')
  }, [token, user])

  // Toast real-time events
  useEffect(() => {
    if (!lastEvent) return
    const icons: Record<string, string> = { CHECK_IN:'✅', CHECK_OUT:'🏁', AUTO_ABSENT:'⚠️' }
    const msgs: Record<string, string> = {
      CHECK_IN:    `${lastEvent.userName} check-in @ ${lastEvent.location}`,
      CHECK_OUT:   `${lastEvent.userName} check-out`,
      AUTO_ABSENT: `${lastEvent.count} karyawan ditandai absen otomatis`,
    }
    if (msgs[lastEvent.type]) toast(msgs[lastEvent.type], { icon: icons[lastEvent.type] })
  }, [lastEvent])

  const handleLogout = async () => {
    await authApi.logout().catch(() => {})
    logout()
    router.replace('/auth/login')
  }

  if (!token || !user) return null

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b" style={{ borderColor:'var(--border)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background:'var(--brand)', boxShadow:'0 0 12px var(--brand-glow)' }}>
          <MapPin size={15} color="#fff" />
        </div>
        <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:'1.1rem', color:'var(--text)' }}>
          AttendX
        </span>
        <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-mono"
          style={{ background: connected ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
            color: connected ? '#10b981' : '#ef4444' }}>
          {connected ? 'LIVE' : 'OFF'}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname.startsWith(href)
          return (
            <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                active ? 'shadow-glow-sm' : 'hover:opacity-80'
              )}
              style={{
                background: active ? 'var(--brand-dim)' : 'transparent',
                color: active ? 'var(--brand)' : 'var(--text-muted)',
                border: active ? '1px solid rgba(19,186,154,0.2)' : '1px solid transparent',
              }}>
              <Icon size={17} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Online indicator */}
      <div className="px-5 py-3 border-t" style={{ borderColor:'var(--border)' }}>
        <div className="flex items-center gap-2 text-xs" style={{ color:'var(--text-muted)' }}>
          <span className="beacon w-2 h-2 rounded-full" style={{ background:'var(--brand)', color:'var(--brand)' }} />
          <span>{onlineCount} online sekarang</span>
        </div>
      </div>

      {/* User */}
      <div className="p-3 border-t" style={{ borderColor:'var(--border)' }}>
        <div className="flex items-center gap-3 p-2 rounded-xl" style={{ background:'var(--bg-hover)' }}>
          <Avatar name={user.fullName} size={34} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>
              {user.fullName}
            </p>
            <p className="text-xs truncate" style={{ color:'var(--text-muted)' }}>
              {user.role.replace('_', ' ')}
            </p>
          </div>
          <button onClick={handleLogout} title="Logout"
            className="p-1.5 rounded-lg transition-colors hover:opacity-80"
            style={{ color:'var(--text-faint)' }}>
            <LogOut size={15} />
          </button>
        </div>
        <div className="mt-2 flex justify-between items-center">
          <ThemeToggle className="flex-1 mr-2" />
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'var(--bg)' }}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-56 xl:w-60 border-r flex-shrink-0"
        style={{ borderColor:'var(--border)', background:'var(--bg-card)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 h-full border-r" style={{ borderColor:'var(--border)', background:'var(--bg-card)' }}>
            <button onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg" style={{ color:'var(--text-muted)' }}>
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar mobile */}
        <header className="lg:hidden flex items-center gap-3 px-4 h-14 border-b flex-shrink-0"
          style={{ borderColor:'var(--border)', background:'var(--bg-card)' }}>
          <button onClick={() => setSidebarOpen(true)} style={{ color:'var(--text-muted)' }}>
            <Menu size={20} />
          </button>
          <span style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'var(--text)', fontSize:'1rem' }}>
            AttendX
          </span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
