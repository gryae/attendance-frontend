'use client'
import { useEffect, useState, useCallback } from 'react'
import api from '@/lib/api'
import { Search, UserPlus, ToggleLeft, ToggleRight, Users, MapPin } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const ROLE_MAP: Record<string, { label: string; cls: string }> = {
  SUPER_ADMIN: { label: 'Super Admin', cls: 'badge-red' },
  ADMIN: { label: 'Admin', cls: 'badge-blue' },
  SUPERVISOR: { label: 'Supervisor', cls: 'badge-yellow' },
  EMPLOYEE: { label: 'Karyawan', cls: 'badge-gray' },
}

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ fullName: '', email: '', employeeId: '', department: '', position: '', role: 'EMPLOYEE' })
  const [creating, setCreating] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' })
      if (search) params.set('search', search)
      if (roleFilter) params.set('role', roleFilter)
      const { data } = await api.get(`/users?${params}`)
      setUsers(data.data.data)
      setTotal(data.data.meta.total)
    } finally { setLoading(false) }
  }, [search, roleFilter, page])

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t) }, [load])

  const toggleActive = async (id: string, name: string, current: boolean) => {
    try {
      await api.patch(`/users/${id}/toggle-active`)
      toast.success(`${name} ${!current ? 'diaktifkan' : 'dinonaktifkan'}`)
      load()
    } catch { toast.error('Gagal mengubah status') }
  }

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault(); setCreating(true)
    try {
      await api.post('/users', form)
      toast.success('Karyawan berhasil ditambahkan!')
      setShowCreate(false)
      setForm({ fullName: '', email: '', employeeId: '', department: '', position: '', role: 'EMPLOYEE' })
      load()
    } catch (err: any) { toast.error(err.response?.data?.message || 'Gagal') }
    finally { setCreating(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Manajemen Karyawan</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">Total {total} karyawan terdaftar</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary gap-2"><UserPlus size={15} /> Tambah</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input className="input pl-9" placeholder="Cari nama, email, atau ID..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
        </div>
        <select className="input w-auto" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1) }}>
          <option value="">Semua Role</option>
          {Object.entries(ROLE_MAP).map(([v, { label }]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--bg-elevated)]">
                {['Karyawan','ID','Departemen','Role','Lokasi','Login Terakhir','Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {loading ? Array(8).fill(0).map((_, i) => (
                <tr key={i}>{Array(7).fill(0).map((_, j) => (
                  <td key={j} className="px-4 py-3"><div className="h-4 bg-[var(--bg-elevated)] rounded animate-pulse" /></td>
                ))}</tr>
              )) : users.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-[var(--text-muted)]">
                  <Users size={32} className="mx-auto mb-2 opacity-30" />Tidak ada karyawan</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-field-500/10 flex items-center justify-center text-field-600 dark:text-field-400 text-xs font-bold shrink-0">{u.fullName?.[0]}</div>
                      <div><p className="font-semibold text-[var(--text-primary)]">{u.fullName}</p><p className="text-xs text-[var(--text-muted)]">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">{u.employeeId}</td>
                  <td className="px-4 py-3 text-[var(--text-secondary)]">{u.department || '–'}</td>
                  <td className="px-4 py-3"><span className={clsx('badge', ROLE_MAP[u.role]?.cls)}>{ROLE_MAP[u.role]?.label || u.role}</span></td>
                  <td className="px-4 py-3">
                    {u.locations?.length ? <span className="flex items-center gap-1 text-xs text-[var(--text-secondary)]"><MapPin size={11} className="text-field-500" />{u.locations[0]?.location?.name}{u.locations.length > 1 && ` +${u.locations.length-1}`}</span>
                      : <span className="text-xs text-[var(--text-muted)]">–</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{u.lastLoginAt ? format(new Date(u.lastLoginAt), 'dd MMM HH:mm') : 'Belum pernah'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(u.id, u.fullName, u.isActive)}
                      className={clsx('flex items-center gap-1.5 text-xs font-semibold transition-colors',
                        u.isActive ? 'text-field-500 hover:text-field-600' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                      )}>
                      {u.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                      {u.isActive ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 15 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--border)]">
            <p className="text-xs text-[var(--text-muted)]">Total {total} karyawan</p>
            <div className="flex gap-1.5">
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} className="btn-secondary !py-1 !px-3 text-xs disabled:opacity-40">←</button>
              <span className="px-3 py-1 text-xs font-mono">Hal {page}</span>
              <button onClick={() => setPage(p => p+1)} disabled={users.length<15} className="btn-secondary !py-1 !px-3 text-xs disabled:opacity-40">→</button>
            </div>
          </div>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-md p-6 shadow-2xl animate-slide-up">
            <div className="flex items-center gap-2 mb-5">
              <UserPlus size={18} className="text-field-500" />
              <h2 className="section-title text-base">Tambah Karyawan</h2>
              <button onClick={() => setShowCreate(false)} className="ml-auto text-[var(--text-muted)]">✕</button>
            </div>
            <form onSubmit={createUser} className="space-y-3">
              <div><label className="label">Nama Lengkap</label><input className="input" required value={form.fullName} onChange={e => setForm(p=>({...p,fullName:e.target.value}))} placeholder="Ahmad Fauzi" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} placeholder="ahmad@co.id" /></div>
                <div><label className="label">Employee ID</label><input className="input" required value={form.employeeId} onChange={e => setForm(p=>({...p,employeeId:e.target.value}))} placeholder="EMP-006" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Departemen</label><input className="input" value={form.department} onChange={e => setForm(p=>({...p,department:e.target.value}))} placeholder="Field Ops" /></div>
                <div><label className="label">Jabatan</label><input className="input" value={form.position} onChange={e => setForm(p=>({...p,position:e.target.value}))} placeholder="Teknisi" /></div>
              </div>
              <div><label className="label">Role</label>
                <select className="input" value={form.role} onChange={e => setForm(p=>({...p,role:e.target.value}))}>
                  {Object.entries(ROLE_MAP).map(([v,{label}]) => <option key={v} value={v}>{label}</option>)}
                </select>
              </div>
              <p className="text-xs text-[var(--text-muted)] bg-[var(--bg-elevated)] px-3 py-2 rounded-lg">Password default: <span className="font-mono font-semibold">Employee@123</span></p>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary flex-1 justify-center">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={creating}>{creating ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
