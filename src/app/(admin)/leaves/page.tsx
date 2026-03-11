'use client'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { leavesApi } from '@/lib/api'
import { Avatar, StatusBadge, EmptyState, Spinner } from '@/components/shared/ui'
import { FileText, Check, X, ChevronDown, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

const LEAVE_TYPES: Record<string, string> = {
  SICK:'Sakit', ANNUAL:'Tahunan', EMERGENCY:'Darurat',
  UNPAID:'Tanpa Bayar', MATERNITY:'Melahirkan', PATERNITY:'Ayah'
}

export default function AdminLeavesPage() {
  const qc = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('PENDING')
  const [reviewModal, setReviewModal] = useState<{ id: string; action: 'approve'|'reject' } | null>(null)
  const [reviewNote, setReviewNote] = useState('')

  const { data, isLoading } = useQuery(
    ['admin-leaves', statusFilter],
    () => leavesApi.list({ status: statusFilter || undefined, limit: 50 }),
    { keepPreviousData: true }
  )

  const { mutate: review, isLoading: reviewing } = useMutation(
    ({ id, action, note }: any) =>
      action === 'approve' ? leavesApi.approve(id, note) : leavesApi.reject(id, note),
    {
      onSuccess: (_, vars) => {
        toast.success(vars.action === 'approve' ? 'Cuti disetujui ✅' : 'Cuti ditolak ❌')
        qc.invalidateQueries('admin-leaves')
        setReviewModal(null)
        setReviewNote('')
      },
      onError: (e: any) => {
        toast.error(e?.message || 'Gagal')
      }
    }
  )

  const leaves: any[] = Array.isArray((data as any)?.data)
    ? (data as any).data
    : ((data as any)?.data?.data || [])

  return (
    <div className="p-4 md:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:800, color:'var(--text)' }}>
            Manajemen Cuti
          </h1>
          <p className="text-sm mt-0.5" style={{ color:'var(--text-muted)' }}>
            Review pengajuan cuti karyawan
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value:'PENDING', label:'Menunggu', color:'#f59e0b' },
          { value:'APPROVED', label:'Disetujui', color:'#10b981' },
          { value:'REJECTED', label:'Ditolak',  color:'#ef4444' },
          { value:'', label:'Semua', color:'var(--text-muted)' },
        ].map(tab => (
          <button key={tab.value} onClick={() => setStatusFilter(tab.value)}
            className="px-4 py-1.5 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: statusFilter === tab.value ? tab.color + '20' : 'var(--bg-card)',
              color: statusFilter === tab.value ? tab.color : 'var(--text-muted)',
              border: `1px solid ${statusFilter === tab.value ? tab.color + '40' : 'var(--border)'}`,
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table / Cards */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Spinner /></div>
      ) : leaves.length === 0 ? (
        <EmptyState icon={<FileText size={22} />} title="Tidak ada pengajuan cuti"
          desc="Pengajuan cuti karyawan akan tampil di sini" />
      ) : (
        <div className="space-y-3 stagger">
          {leaves.map((leave: any) => (
            <div key={leave.id} className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              {/* User info */}
              <div className="flex items-center gap-3 sm:w-52">
                <Avatar name={leave.user?.fullName || '?'} size={38} />
                <div>
                  <p className="font-semibold text-sm" style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>
                    {leave.user?.fullName}
                  </p>
                  <p className="text-xs" style={{ color:'var(--text-faint)' }}>
                    {leave.user?.employeeId} · {leave.user?.department}
                  </p>
                </div>
              </div>

              {/* Leave details */}
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>
                  <p className="text-xs mb-0.5" style={{ color:'var(--text-faint)' }}>Jenis</p>
                  <p style={{ color:'var(--text)', fontWeight:600 }}>{LEAVE_TYPES[leave.type] || leave.type}</p>
                </div>
                <div>
                  <p className="text-xs mb-0.5" style={{ color:'var(--text-faint)' }}>Tanggal</p>
                  <p style={{ color:'var(--text)' }}>
                    {dayjs(leave.startDate).format('DD MMM')} – {dayjs(leave.endDate).format('DD MMM YYYY')}
                  </p>
                </div>
                <div>
                  <p className="text-xs mb-0.5" style={{ color:'var(--text-faint)' }}>Durasi</p>
                  <p style={{ color:'var(--text)' }}>{leave.totalDays} hari</p>
                </div>
                <div>
                  <p className="text-xs mb-0.5" style={{ color:'var(--text-faint)' }}>Status</p>
                  <StatusBadge status={leave.status} />
                </div>
              </div>

              {/* Reason */}
              <div className="text-sm max-w-xs hidden lg:block">
                <p className="text-xs mb-0.5" style={{ color:'var(--text-faint)' }}>Alasan</p>
                <p className="truncate" style={{ color:'var(--text-muted)' }}>{leave.reason}</p>
              </div>

              {/* Actions */}
              {leave.status === 'PENDING' && (
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => setReviewModal({ id: leave.id, action: 'approve' })}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80"
                    style={{ background:'rgba(16,185,129,0.15)', color:'#10b981', border:'1px solid rgba(16,185,129,0.25)' }}>
                    <Check size={14} /> Setujui
                  </button>
                  <button onClick={() => setReviewModal({ id: leave.id, action: 'reject' })}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80"
                    style={{ background:'rgba(239,68,68,0.1)', color:'#ef4444', border:'1px solid rgba(239,68,68,0.2)' }}>
                    <X size={14} /> Tolak
                  </button>
                </div>
              )}

              {leave.status !== 'PENDING' && leave.reviewNote && (
                <div className="text-xs max-w-[140px] flex-shrink-0">
                  <p style={{ color:'var(--text-faint)' }}>Catatan:</p>
                  <p style={{ color:'var(--text-muted)' }}>{leave.reviewNote}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Review modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background:'rgba(0,0,0,0.6)', backdropFilter:'blur(4px)' }}>
          <div className="card p-6 w-full max-w-md animate-slide-up">
            <h3 className="text-lg font-bold mb-1" style={{ fontFamily:'var(--font-display)', color:'var(--text)' }}>
              {reviewModal.action === 'approve' ? '✅ Setujui Cuti' : '❌ Tolak Cuti'}
            </h3>
            <p className="text-sm mb-4" style={{ color:'var(--text-muted)' }}>
              {reviewModal.action === 'approve'
                ? 'Pengajuan cuti akan disetujui dan otomatis dibuat di absensi.'
                : 'Berikan alasan penolakan kepada karyawan.'}
            </p>
            <textarea
              value={reviewNote}
              onChange={e => setReviewNote(e.target.value)}
              className="input-base resize-none"
              rows={3}
              placeholder={reviewModal.action === 'approve' ? 'Catatan (opsional)' : 'Alasan penolakan...'}
            />
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setReviewModal(null); setReviewNote('') }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-80"
                style={{ background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text-muted)' }}>
                Batal
              </button>
              <button
                onClick={() => review({ id: reviewModal.id, action: reviewModal.action, note: reviewNote })}
                disabled={reviewing}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                style={{
                  background: reviewModal.action === 'approve' ? '#10b981' : '#ef4444',
                  color: '#fff',
                }}>
                {reviewing ? <Spinner size={16} /> : (reviewModal.action === 'approve' ? 'Ya, Setujui' : 'Ya, Tolak')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
