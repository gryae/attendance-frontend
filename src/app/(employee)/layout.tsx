'use client'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { MapPin, History, FileText, User, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/auth.store'
import { authApi } from '@/lib/api'
import { ThemeToggle, Avatar } from '@/components/shared/ui'
import { clsx } from 'clsx'

const tabs = [
  { href: '/employee/checkin', icon: MapPin,   label: 'Absensi' },
  { href: '/employee/history', icon: History,   label: 'Riwayat' },
  { href: '/employee/leave-request',  icon: FileText,  label: 'Cuti'    },
]

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, logout } = useAuthStore()

  useEffect(() => {
    if (!token) { router.replace('/auth/login'); return }
    // Admins can view employee pages too (for demo), but redirect if strict
  }, [token])

  const handleLogout = async () => {
    await authApi.logout().catch(() => {})
    logout()
    router.replace('/auth/login')
  }

  if (!token || !user) return null

  return (
    <div className="flex flex-col min-h-screen" style={{ background:'var(--bg)' }}>
      {/* Top header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 px-4 h-14 border-b flex-shrink-0"
        style={{ borderColor:'var(--border)', background:'var(--bg-card)', backdropFilter:'blur(12px)' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background:'var(--brand)', boxShadow:'0 0 10px var(--brand-glow)' }}>
          <MapPin size={13} color="#fff" />
        </div>
        <span style={{ fontFamily:'var(--font-display)', fontWeight:800, fontSize:'1rem', color:'var(--text)' }}>
          AttendX
        </span>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Avatar name={user.fullName} size={30} />
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t pb-safe"
        style={{ background:'var(--bg-card)', borderColor:'var(--border)', backdropFilter:'blur(16px)' }}>
        <div className="flex items-center justify-around px-2 h-16">
          {tabs.map(({ href, icon: Icon, label }) => {
            const active = pathname.startsWith(href)
            return (
              <Link key={href} href={href}
                className="flex flex-col items-center gap-1 py-1 px-4 rounded-xl transition-all"
                style={{ color: active ? 'var(--brand)' : 'var(--text-faint)' }}>
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                <span style={{ fontSize:'0.6875rem', fontWeight: active ? 700 : 400 }}>{label}</span>
              </Link>
            )
          })}
          <button onClick={handleLogout}
            className="flex flex-col items-center gap-1 py-1 px-4 rounded-xl transition-all"
            style={{ color:'var(--text-faint)' }}>
            <LogOut size={20} strokeWidth={1.8} />
            <span style={{ fontSize:'0.6875rem' }}>Keluar</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
