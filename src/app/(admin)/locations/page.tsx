'use client'
import { useEffect, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import api from '@/lib/api'
import { MapPin, Plus, Edit2, Power, Users, Target } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const LocationsMap = dynamic(() => import('@/components/admin/LocationsMap'), {
  ssr: false,
  loading: () => <div className="h-64 rounded-xl bg-[var(--bg-elevated)] animate-pulse flex items-center justify-center"><MapPin className="text-[var(--text-muted)]" size={20} /></div>
})

export default function LocationsPage() {
  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [form, setForm] = useState({ name: '', address: '', latitude: '', longitude: '', radius: '100' })
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/locations')
      setLocations(data.data)
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setSelected(null); setForm({ name: '', address: '', latitude: '', longitude: '', radius: '100' }); setShowForm(true) }
  const openEdit = (loc: any) => {
    setSelected(loc)
    setForm({ name: loc.name, address: loc.address, latitude: String(loc.latitude), longitude: String(loc.longitude), radius: String(loc.radius) })
    setShowForm(true)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude), radius: parseFloat(form.radius) }
      if (selected) {
        await api.put(`/locations/${selected.id}`, payload)
        toast.success('Lokasi diperbarui!')
      } else {
        await api.post('/locations', payload)
        toast.success('Lokasi berhasil ditambahkan!')
      }
      setShowForm(false)
      load()
    } catch (e: any) { toast.error(e.response?.data?.message || 'Gagal') }
    finally { setSaving(false) }
  }

  const toggle = async (loc: any) => {
    try {
      await api.put(`/locations/${loc.id}`, { isActive: !loc.isActive })
      toast.success(`Lokasi ${!loc.isActive ? 'diaktifkan' : 'dinonaktifkan'}`)
      load()
    } catch { toast.error('Gagal') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Lokasi Geofencing</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{locations.filter(l => l.isActive).length} lokasi aktif</p>
        </div>
        <button onClick={openCreate} className="btn-primary gap-2"><Plus size={15} /> Tambah Lokasi</button>
      </div>

      {/* Map */}
      <div className="card overflow-hidden" style={{ height: 320 }}>
        <LocationsMap locations={locations} />
      </div>

      {/* Location cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? Array(4).fill(0).map((_, i) => (
          <div key={i} className="card p-5 animate-pulse space-y-3">
            <div className="h-4 w-32 bg-[var(--bg-elevated)] rounded" />
            <div className="h-3 w-48 bg-[var(--bg-elevated)] rounded" />
          </div>
        )) : locations.map((loc) => (
          <div key={loc.id} className={clsx('card p-5 transition-all hover:shadow-md', !loc.isActive && 'opacity-60')}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center', loc.isActive ? 'bg-field-500/10' : 'bg-[var(--bg-elevated)]')}>
                  <MapPin size={16} className={loc.isActive ? 'text-field-500' : 'text-[var(--text-muted)]'} />
                </div>
                <div>
                  <p className="font-bold text-[var(--text-primary)]">{loc.name}</p>
                  <span className={clsx('badge text-[10px]', loc.isActive ? 'badge-green' : 'badge-gray')}>
                    {loc.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(loc)} className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => toggle(loc)} className={clsx('p-1.5 rounded-lg transition-colors',
                  loc.isActive ? 'text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20' : 'text-field-500 hover:bg-field-50 dark:hover:bg-field-950/20'
                )}>
                  <Power size={14} />
                </button>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] mb-3">{loc.address}</p>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                <Target size={11} className="text-field-500" /> Radius: {loc.radius}m
              </span>
              {loc._count && (
                <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                  <Users size={11} /> {loc._count.assignments} karyawan
                </span>
              )}
            </div>
            <p className="text-[10px] font-mono text-[var(--text-muted)] mt-2">
              {loc.latitude.toFixed(6)}, {loc.longitude.toFixed(6)}
            </p>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-md p-6 shadow-2xl animate-slide-up">
            <div className="flex items-center gap-2 mb-5">
              <MapPin size={17} className="text-field-500" />
              <h2 className="section-title text-base">{selected ? 'Edit Lokasi' : 'Tambah Lokasi'}</h2>
              <button onClick={() => setShowForm(false)} className="ml-auto text-[var(--text-muted)]">✕</button>
            </div>
            <form onSubmit={save} className="space-y-3">
              <div>
                <label className="label">Nama Lokasi</label>
                <input className="input" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Kantor Pusat Jakarta" />
              </div>
              <div>
                <label className="label">Alamat</label>
                <input className="input" required value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="Jl. Sudirman No. 1, Jakarta" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Latitude</label>
                  <input className="input font-mono" type="number" step="any" required value={form.latitude} onChange={e => setForm(p => ({ ...p, latitude: e.target.value }))} placeholder="-6.2088" />
                </div>
                <div>
                  <label className="label">Longitude</label>
                  <input className="input font-mono" type="number" step="any" required value={form.longitude} onChange={e => setForm(p => ({ ...p, longitude: e.target.value }))} placeholder="106.8456" />
                </div>
              </div>
              <div>
                <label className="label">Radius Check-in (meter)</label>
                <input className="input" type="number" min="10" max="5000" required value={form.radius} onChange={e => setForm(p => ({ ...p, radius: e.target.value }))} />
                <p className="text-xs text-[var(--text-muted)] mt-1">Rekomendasi: 50–200m untuk lokasi outdoor</p>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1 justify-center">Batal</button>
                <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
