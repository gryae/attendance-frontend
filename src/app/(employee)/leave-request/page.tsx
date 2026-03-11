'use client'
import { useEffect, useState, useCallback } from 'react'
import { leavesApi } from '@/lib/api'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { PlusCircle, FileText, Clock, CheckCircle2, XCircle, ChevronUp, Calendar } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const TYPE_OPTIONS = [
  { value: 'SICK', label: 'Sakit' },
  { value: 'ANNUAL', label: 'Tahunan' },
  { value: 'EMERGENCY', label: 'Darurat' },
  { value: 'UNPAID', label: 'Tanpa Gaji' },
  { value: 'MATERNITY', label: 'Melahirkan' },
  { value: 'PATERNITY', label: 'Ayah' },
]

const STATUS_CFG: Record<string, { label: string; icon: any; cls: string }> = {
  PENDING: { label: 'Menunggu', icon: Clock, cls: 'badge-yellow' },
  APPROVED: { label: 'Disetujui', icon: CheckCircle2, cls: 'badge-green' },
  REJECTED: { label: 'Ditolak', icon: XCircle, cls: 'badge-red' },
}

export default function LeaveRequestPage() {
  const [leaves, setLeaves] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ type: 'ANNUAL', startDate: '', endDate: '', reason: '' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await leavesApi.myList({ limit: 20 })
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.data) ? res.data.data : []
      setLeaves(list)
    } catch {
      setLeaves([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const totalDays =
    form.startDate && form.endDate
      ? Math.max(1, Math.floor((new Date(form.endDate).getTime() - new Date(form.startDate).getTime()) / 86400000) + 1)
      : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.startDate || !form.endDate || !form.reason.trim()) {
      toast.error('Lengkapi semua field')
      return
    }
    if (new Date(form.endDate) < new Date(form.startDate)) {
      toast.error('Tanggal selesai harus setelah tanggal mulai')
      return
    }

    setSubmitting(true)
    try {
      await leavesApi.create(form)
      toast.success('Pengajuan cuti berhasil dikirim')
      setShowForm(false)
      setForm({ type: 'ANNUAL', startDate: '', endDate: '', reason: '' })
      await load()
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Gagal mengajukan cuti')
    } finally {
      setSubmitting(false)
    }
  }

  const pending = leaves.filter((l) => l.status === 'PENDING').length
  const approved = leaves.filter((l) => l.status === 'APPROVED').length

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Pengajuan Cuti</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{leaves.length} total pengajuan</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={clsx(
            'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all',
            showForm ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]' : 'btn-primary',
          )}
        >
          {showForm ? (
            <>
              <ChevronUp size={15} /> Tutup
            </>
          ) : (
            <>
              <PlusCircle size={15} /> Ajukan Cuti
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Menunggu', value: pending, color: 'text-amber-500' },
          { label: 'Disetujui', value: approved, color: 'text-field-500' },
          { label: 'Total', value: leaves.length, color: 'text-[var(--text-primary)]' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-3 text-center">
            <p className={clsx('text-2xl font-bold', color)} style={{ fontFamily: 'var(--font-barlow)' }}>
              {value}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">{label}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="card p-5 border-field-500/30 border animate-slide-up">
          <div className="flex items-center gap-2 mb-4">
            <FileText size={15} className="text-field-500" />
            <p className="font-bold text-[var(--text-primary)]">Form Pengajuan Cuti</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="label">Jenis Cuti</label>
              <div className="grid grid-cols-2 gap-2">
                {TYPE_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, type: value }))}
                    className={clsx(
                      'px-3 py-2.5 rounded-xl text-sm font-medium border transition-all text-left',
                      form.type === value
                        ? 'border-field-500 bg-field-500/10 text-field-600 dark:text-field-400'
                        : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Tanggal Mulai</label>
                <input
                  type="date"
                  className="input"
                  required
                  min={format(new Date(), 'yyyy-MM-dd')}
                  value={form.startDate}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">Tanggal Selesai</label>
                <input
                  type="date"
                  className="input"
                  required
                  min={form.startDate || format(new Date(), 'yyyy-MM-dd')}
                  value={form.endDate}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                />
              </div>
            </div>

            {totalDays > 0 && (
              <div className="flex items-center gap-1.5 text-sm text-field-500 font-semibold">
                <Calendar size={14} />
                {totalDays} hari kerja
              </div>
            )}

            <div>
              <label className="label">Alasan</label>
              <textarea
                className="input resize-none"
                rows={3}
                required
                placeholder="Jelaskan alasan pengajuan cuti..."
                value={form.reason}
                onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1 justify-center">
                Batal
              </button>
              <button type="submit" className="btn-primary flex-1 justify-center" disabled={submitting}>
                {submitting ? 'Mengirim...' : 'Kirim Pengajuan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Riwayat Pengajuan</p>
        <div className="space-y-2">
          {loading ? (
            Array(4)
              .fill(0)
              .map((_, i) => (
                <div key={i} className="card p-4 animate-pulse">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)]" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-32 bg-[var(--bg-elevated)] rounded" />
                      <div className="h-3 w-48 bg-[var(--bg-elevated)] rounded" />
                    </div>
                  </div>
                </div>
              ))
          ) : leaves.length === 0 ? (
            <div className="card p-10 text-center">
              <FileText size={28} className="mx-auto mb-2 text-[var(--text-muted)] opacity-30" />
              <p className="text-[var(--text-muted)] text-sm">Belum ada pengajuan cuti</p>
            </div>
          ) : (
            leaves.map((leave) => {
              const cfg = STATUS_CFG[leave.status] || STATUS_CFG.PENDING
              const Icon = cfg.icon
              const typeLabel = TYPE_OPTIONS.find((t) => t.value === leave.type)?.label || leave.type

              return (
                <div key={leave.id} className="card p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center shrink-0">
                      <Icon
                        size={17}
                        className={
                          leave.status === 'APPROVED'
                            ? 'text-field-500'
                            : leave.status === 'REJECTED'
                              ? 'text-red-400'
                              : 'text-amber-500'
                        }
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-sm text-[var(--text-primary)]">{typeLabel}</span>
                        <span className={clsx('badge text-[10px]', cfg.cls)}>{cfg.label}</span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {format(new Date(leave.startDate), 'd MMM', { locale: id })}
                        {' - '}
                        {format(new Date(leave.endDate), 'd MMM yyyy', { locale: id })}
                        {' · '}
                        <span className="font-semibold text-[var(--text-secondary)]">{leave.totalDays} hari</span>
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">{leave.reason}</p>
                      {leave.reviewNote && (
                        <p className="text-xs bg-[var(--bg-elevated)] px-2 py-1 rounded mt-2 text-[var(--text-secondary)]">
                          Catatan: {leave.reviewNote}
                        </p>
                      )}
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] shrink-0">
                      {format(new Date(leave.createdAt), 'd MMM', { locale: id })}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
