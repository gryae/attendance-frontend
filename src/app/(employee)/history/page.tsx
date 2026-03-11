'use client'
import { useEffect, useState, useCallback } from 'react'
import api from '@/lib/api'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { id } from 'date-fns/locale'
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react'
import clsx from 'clsx'

const STATUS_CONFIG: Record<string, { label: string; cls: string; dot: string }> = {
  PRESENT: { label: 'Hadir', cls: 'badge-green', dot: 'bg-field-500' },
  LATE: { label: 'Terlambat', cls: 'badge-yellow', dot: 'bg-amber-500' },
  ABSENT: { label: 'Absen', cls: 'badge-red', dot: 'bg-red-500' },
  ON_LEAVE: { label: 'Cuti', cls: 'badge-blue', dot: 'bg-blue-500' },
  HALF_DAY: { label: 'Setengah Hari', cls: 'badge-gray', dot: 'bg-slate-400' },
}

export default function HistoryPage() {
  const [records, setRecords] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [summary, setSummary] = useState({ present: 0, late: 0, absent: 0, onLeave: 0 })

  const load = useCallback(async () => {
    setLoading(true)
    const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd')
    const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd')

    try {
      const { data } = await api.get(`/attendance/my-history?startDate=${start}&endDate=${end}&limit=50`)
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data?.data?.data) ? data.data.data : []

      setRecords(list)
      setSummary({
        present: list.filter((r: any) => r.status === 'PRESENT').length,
        late: list.filter((r: any) => r.status === 'LATE').length,
        absent: list.filter((r: any) => r.status === 'ABSENT').length,
        onLeave: list.filter((r: any) => r.status === 'ON_LEAVE').length,
      })
    } catch {
      setRecords([])
      setSummary({ present: 0, late: 0, absent: 0, onLeave: 0 })
    } finally {
      setLoading(false)
    }
  }, [currentMonth])

  useEffect(() => {
    load()
  }, [load])

  const prevMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1))
  const nextMonth = () => setCurrentMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1))
  const isCurrentMonth = format(currentMonth, 'yyyy-MM') === format(new Date(), 'yyyy-MM')

  const safeRecords = Array.isArray(records) ? records : []
  const totalWork = safeRecords.reduce((s, r) => s + (r.workDuration || 0), 0)
  const totalPresent = summary.present + summary.late
  const attendanceRate = safeRecords.length > 0 ? Math.round((totalPresent / safeRecords.length) * 100) : 0

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <button onClick={prevMonth} className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] transition-colors">
          <ChevronLeft size={18} />
        </button>
        <h2 style={{ fontFamily: 'var(--font-barlow)' }} className="text-xl font-bold uppercase tracking-wide capitalize text-[var(--text-primary)]">
          {format(currentMonth, 'MMMM yyyy', { locale: id })}
        </h2>
        <button
          onClick={nextMonth}
          disabled={isCurrentMonth}
          className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] disabled:opacity-30 transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Hadir', value: summary.present, color: 'text-field-500' },
          { label: 'Terlambat', value: summary.late, color: 'text-amber-500' },
          { label: 'Absen', value: summary.absent, color: 'text-red-400' },
          { label: 'Cuti', value: summary.onLeave, color: 'text-blue-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-3 text-center">
            <p className={clsx('text-2xl font-bold', color)} style={{ fontFamily: 'var(--font-barlow)' }}>{value}</p>
            <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between text-sm mb-3">
          <div className="flex items-center gap-1.5">
            <TrendingUp size={14} className="text-field-500" />
            <span className="font-semibold text-[var(--text-primary)]">Tingkat Kehadiran</span>
          </div>
          <span style={{ fontFamily: 'var(--font-barlow)' }} className="text-2xl font-bold text-field-500">{attendanceRate}%</span>
        </div>
        <div className="h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-field-500 to-field-400 transition-all duration-700" style={{ width: `${attendanceRate}%` }} />
        </div>
        <p className="text-xs text-[var(--text-muted)] mt-2">
          Total jam kerja: <span className="font-semibold text-[var(--text-secondary)]">{Math.floor(totalWork / 60)}j {totalWork % 60}m</span>
        </p>
      </div>

      <div className="space-y-2">
        {loading ? (
          Array(8)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-24 bg-[var(--bg-elevated)] rounded" />
                    <div className="h-3 w-40 bg-[var(--bg-elevated)] rounded" />
                  </div>
                </div>
              </div>
            ))
        ) : safeRecords.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar size={32} className="mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
            <p className="text-[var(--text-muted)]">Belum ada data absensi bulan ini</p>
          </div>
        ) : (
          safeRecords.map((rec) => {
            const cfg = STATUS_CONFIG[rec.status] || STATUS_CONFIG.ABSENT
            const workH = rec.workDuration ? `${Math.floor(rec.workDuration / 60)}j ${rec.workDuration % 60}m` : null

            return (
              <div key={rec.id} className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] flex items-center justify-center shrink-0">
                    <span style={{ fontFamily: 'var(--font-barlow)' }} className="text-base font-bold text-[var(--text-secondary)]">
                      {format(new Date(rec.date), 'd')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-[var(--text-primary)] capitalize">
                        {format(new Date(rec.date), 'EEE, d MMM', { locale: id })}
                      </span>
                      <span className={clsx('badge text-[10px]', cfg.cls)}>{cfg.label}</span>
                      {rec.lateMinutes > 0 && <span className="badge badge-yellow text-[10px]">+{rec.lateMinutes}m</span>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-[var(--text-muted)]">
                      {rec.checkInTime && (
                        <span className="flex items-center gap-1">
                          <Clock size={10} />
                          {format(new Date(rec.checkInTime), 'HH:mm')}
                          {rec.checkOutTime && ` - ${format(new Date(rec.checkOutTime), 'HH:mm')}`}
                        </span>
                      )}
                      {workH && <span className="flex items-center gap-1 text-field-500/80">{workH}</span>}
                      {rec.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={9} className="text-field-500" />
                          {rec.location.name}
                          {rec.checkInDistance != null && ` (${rec.checkInDistance}m)`}
                        </span>
                      )}
                    </div>
                    {rec.overtimeMinutes > 0 && (
                      <p className="text-[10px] text-amber-500 mt-1">
                        Lembur: {Math.floor(rec.overtimeMinutes / 60)}j {rec.overtimeMinutes % 60}m
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
