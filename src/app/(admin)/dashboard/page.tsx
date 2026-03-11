'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useQuery } from 'react-query'
import { dashboardApi, attendanceApi } from '@/lib/api'
import { useRealtimeAttendance } from '@/hooks/useRealtime'
import { Avatar, StatusBadge, Skeleton } from '@/components/shared/ui'
import {
  Users, Clock, UserX, TrendingUp, TrendingDown, RefreshCw,
  ChevronRight, Trophy, AlertCircle, MapPin
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import dynamic from 'next/dynamic'
import dayjs from 'dayjs'
import 'dayjs/locale/id'

dayjs.locale('id')

// Dynamic import leaflet (SSR safe)
const LiveMap = dynamic(() => import('@/components/admin/LiveMap'), { ssr: false,
  loading: () => <div className="h-80 rounded-2xl animate-pulse" style={{ background:'var(--bg)' }} /> })

// ── Stat Card ─────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, color, trend }: any) {
  return (
    <div className="card p-5 stagger">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20`, color }}>
          <Icon size={19} />
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 text-xs font-semibold"
            style={{ color: trend >= 0 ? '#10b981' : '#ef4444' }}>
            {trend >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="stat-number text-3xl" style={{ color:'var(--text)' }}>{value ?? '—'}</p>
      <p className="text-sm font-medium mt-1" style={{ color:'var(--text-muted)' }}>{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color:'var(--text-faint)' }}>{sub}</p>}
    </div>
  )
}

// ── Custom Tooltip ────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="card p-3 text-sm" style={{ minWidth: 140 }}>
      <p className="font-semibold mb-2" style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>
        {dayjs(label).format('DD MMM')}
      </p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span style={{ color:'var(--text-muted)' }}>{p.name}</span>
          <span className="ml-auto font-semibold" style={{ color:'var(--text)' }}>{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const { lastEvent, fieldLocations, connected } = useRealtimeAttendance()

  const { data: overview, isLoading: loadingOverview, refetch: refetchOverview } = useQuery(
    ['dashboard-overview', refreshKey], () => dashboardApi.overview(), { refetchInterval: 60_000 }
  )

  const { data: trend, isLoading: loadingTrend } = useQuery(
    'dashboard-trend', () => dashboardApi.trend(14)
  )

  const { data: leaderboard } = useQuery(
    'dashboard-leaderboard', () => dashboardApi.leaderboard()
  )

  const { data: liveData, refetch: refetchLive } = useQuery(
    ['live-tracking', refreshKey], () => attendanceApi.liveTracking(), { refetchInterval: 30_000 }
  )

  // Refetch on WS event
  useEffect(() => {
    if (lastEvent) { refetchOverview(); refetchLive() }
  }, [lastEvent])

  const ov = (overview as any)?.data
  const trendData: any[] = (trend as any)?.data || []
  const lb: any[] = (leaderboard as any)?.data || []
  const live: any = (liveData as any)?.data

  return (
    <div className="p-4 md:p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', fontWeight:800, color:'var(--text)' }}>
            Dashboard
          </h1>
          <p className="text-sm mt-0.5" style={{ color:'var(--text-muted)' }}>
            {dayjs().format('dddd, DD MMMM YYYY')}
          </p>
        </div>
        <button onClick={() => setRefreshKey(k => k+1)}
          className="flex items-center gap-2 text-sm px-3 py-2 rounded-xl transition-all hover:opacity-80"
          style={{ background:'var(--bg-card)', border:'1px solid var(--border)', color:'var(--text-muted)' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        {loadingOverview ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />)
        ) : (
          <>
            <StatCard label="Hadir Hari Ini"   value={ov?.today.present}   icon={Users}   color="#13ba9a"
              sub={`dari ${ov?.today.totalEmployees} karyawan`} trend={ov?.monthly.trend} />
            <StatCard label="Terlambat"         value={ov?.today.late}      icon={Clock}   color="#f59e0b"
              sub={`${ov?.today.attendanceRate}% tingkat kehadiran`} />
            <StatCard label="Tidak Hadir"       value={ov?.today.absent}    icon={UserX}   color="#ef4444"
              sub="Belum check-in" />
            <StatCard label="Cuti Pending"      value={ov?.meta.pendingLeaves} icon={AlertCircle} color="#3b82f6"
              sub="Perlu review" />
          </>
        )}
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Trend chart */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'var(--text)' }}>
              Tren Kehadiran (14 Hari)
            </h2>
          </div>
          {loadingTrend ? <Skeleton className="h-52" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                <defs>
                  <linearGradient id="brandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#13ba9a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#13ba9a" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="lateGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize:11, fill:'var(--text-faint)' }}
                  tickFormatter={v => dayjs(v).format('DD/MM')} />
                <YAxis tick={{ fontSize:11, fill:'var(--text-faint)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="present" name="Hadir" stroke="#13ba9a"
                  strokeWidth={2} fill="url(#brandGrad)" dot={false} />
                <Area type="monotone" dataKey="late" name="Terlambat" stroke="#f59e0b"
                  strokeWidth={2} fill="url(#lateGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Leaderboard */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={17} style={{ color:'var(--brand)' }} />
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'var(--text)' }}>
              Top Kehadiran
            </h2>
          </div>
          <div className="space-y-3">
            {lb.slice(0,6).map((item: any, i) => (
              <div key={item.user?.id} className="flex items-center gap-3">
                <span className="w-6 text-center text-xs font-mono font-bold"
                  style={{ color: i < 3 ? '#f59e0b' : 'var(--text-faint)' }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i+1}`}
                </span>
                <Avatar name={item.user?.fullName || '?'} size={30} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color:'var(--text)' }}>
                    {item.user?.fullName}
                  </p>
                  <p className="text-xs" style={{ color:'var(--text-faint)' }}>
                    {item.totalPresent} hari hadir
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold" style={{ color:'var(--brand)' }}>
                  {item.avgWorkHours}h
                </span>
              </div>
            ))}
            {!lb.length && (
              <p className="text-sm text-center py-8" style={{ color:'var(--text-faint)' }}>
                Belum ada data bulan ini
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Live tracking map */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="beacon w-2.5 h-2.5 rounded-full" style={{ background:'var(--brand)', color:'var(--brand)' }} />
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'var(--text)' }}>
              Live Field Tracking
            </h2>
            {live?.summary && (
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                style={{ background:'var(--brand-dim)', color:'var(--brand)' }}>
                {live.summary.checkedIn} aktif
              </span>
            )}
          </div>
          <span className="text-xs" style={{ color: connected ? '#10b981' : '#ef4444' }}>
            {connected ? '● WebSocket Live' : '● Offline'}
          </span>
        </div>

        <LiveMap
          staticUsers={live?.liveUsers || []}
          fieldLocations={fieldLocations}
        />

        {/* Live user chips */}
        {live?.liveUsers?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {live.liveUsers.map((u: any) => (
              <div key={u.id} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm"
                style={{ background:'var(--bg-hover)', border:'1px solid var(--border)' }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background:'#10b981' }} />
                <Avatar name={u.name} size={20} />
                <span style={{ color:'var(--text)' }}>{u.name}</span>
                {u.location && <span style={{ color:'var(--text-faint)' }}>· {u.location}</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Department breakdown */}
      {ov?.departmentBreakdown?.length > 0 && (
        <div className="card p-5">
          <h2 className="mb-4" style={{ fontFamily:'var(--font-display)', fontWeight:700, color:'var(--text)' }}>
            Kehadiran per Departemen
          </h2>
          <div className="space-y-3">
            {ov.departmentBreakdown.map((d: any) => (
              <div key={d.department}>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color:'var(--text)' }}>{d.department}</span>
                  <span style={{ color:'var(--text-muted)' }}>{d.present} · {d.percentage}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background:'var(--border)' }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width:`${d.percentage}%`, background:'var(--brand)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
