'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, MapPin, ShieldCheck, Clock3 } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth.store'
import { ThemeToggle } from '@/components/shared/ui'

interface LoginForm {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const { setAuth } = useAuthStore()
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>()

  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    try {
      const res: any = await authApi.login(data)
      const payload = res?.data || {}
      const user = payload.user
      const tokens = payload.tokens

      if (!user || !tokens?.accessToken || !tokens?.refreshToken) {
        throw new Error('Respons login tidak valid')
      }

      setAuth(user, tokens.accessToken, tokens.refreshToken)
      toast.success(`Selamat datang, ${user.fullName}!`)

      if (user.role === 'EMPLOYEE') router.replace('/employee/checkin')
      else router.replace('/admin/dashboard')
    } catch (err: any) {
      toast.error(err?.message || 'Login gagal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      <section className="hidden lg:flex w-[44%] min-w-[420px] relative overflow-hidden border-r border-[var(--border)]">
        <div className="absolute inset-0 bg-grid-dark opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0f3c37] via-[#102238] to-[#0b1220]" />

        <div className="relative z-10 p-12 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <MapPin size={18} className="text-emerald-300" />
            </div>
            <div>
              <p className="font-bold text-lg text-white" style={{ fontFamily: 'var(--font-display)' }}>
                AttendX
              </p>
              <p className="text-xs text-slate-300">Smart Field Attendance</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-emerald-300" size={18} />
                <p className="text-sm font-semibold text-white">Aman dan terverifikasi</p>
              </div>
              <p className="text-xs text-slate-300 mt-2">
                Login berbasis JWT dengan refresh token session.
              </p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-3">
                <Clock3 className="text-amber-300" size={18} />
                <p className="text-sm font-semibold text-white">Realtime monitoring</p>
              </div>
              <p className="text-xs text-slate-300 mt-2">
                Pantau aktivitas check-in dan check-out secara langsung.
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-400">© 2026 AttendX</p>
        </div>
      </section>

      <section className="flex-1 flex flex-col items-center justify-center p-6 lg:p-16 relative">
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md animate-slide-up">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[var(--brand-dim)] border border-[var(--border)]">
              <MapPin size={15} className="text-[var(--brand)]" />
            </div>
            <span className="font-bold text-[var(--text)]" style={{ fontFamily: 'var(--font-display)' }}>
              AttendX
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-[2rem] leading-tight font-extrabold text-[var(--text)]" style={{ fontFamily: 'var(--font-display)' }}>
              Login ke Dashboard
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Kelola absensi lapangan dengan GPS dan monitoring realtime.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 card p-5">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                placeholder="nama@perusahaan.com"
                className="input-base"
                {...register('email', { required: 'Email wajib diisi' })}
              />
              {errors.email && <p className="text-xs mt-1 text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="********"
                  className="input-base pr-10"
                  {...register('password', { required: 'Password wajib diisi' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)]"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs mt-1 text-red-400">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-brand w-full h-11 justify-center disabled:opacity-70">
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
