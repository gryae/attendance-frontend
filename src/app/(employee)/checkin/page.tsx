'use client'
import { useState, useRef, useCallback, useEffect } from 'react'
import { useQuery } from 'react-query'
import Webcam from 'react-webcam'
import { attendanceApi, locationsApi } from '@/lib/api'
import { useGPS } from '@/hooks/useGPS'
import { useAuthStore } from '@/store/auth.store'
import { StatusBadge, Spinner } from '@/components/shared/ui'
import { MapPin, Camera, CameraOff, CheckCircle, Clock, Navigation, AlertTriangle, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'

type Step = 'idle' | 'gps' | 'camera' | 'submitting' | 'done'

export default function CheckInPage() {
  const { user } = useAuthStore()
  const { position, error: gpsError, loading: gpsLoading, getPosition } = useGPS()
  const webcamRef = useRef<Webcam>(null)

  const [step, setStep]           = useState<Step>('idle')
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null)
  const [cameraOn, setCameraOn]   = useState(false)
  const [action, setAction]       = useState<'checkin' | 'checkout'>('checkin')
  const [rangeInfo, setRangeInfo] = useState<any>(null)
  const [clock, setClock]         = useState(dayjs().format('HH:mm:ss'))

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClock(dayjs().format('HH:mm:ss')), 1000)
    return () => clearInterval(t)
  }, [])

  // Today's attendance
  const { data: todayData, refetch: refetchToday } = useQuery(
    'attendance-today', () => attendanceApi.today(), { refetchInterval: 60_000 }
  )
  const today: any = (todayData as any)?.data

  // Determine action
  useEffect(() => {
    if (today?.checkInTime && !today?.checkOutTime) setAction('checkout')
    else setAction('checkin')
  }, [today])

  const checkGPS = async () => {
    setStep('gps')
    try {
      const pos = await getPosition()
      // Check if in range
      const res: any = await locationsApi.checkRange(pos.latitude, pos.longitude, pos.accuracy)
      setRangeInfo(res.data)
      setCameraOn(true)
      setStep('camera')
    } catch (e: any) {
      toast.error(e.message || 'Gagal mendapatkan lokasi')
      setStep('idle')
    }
  }

  const captureSelfie = useCallback(() => {
    const img = webcamRef.current?.getScreenshot()
    if (img) { setSelfieUrl(img); setCameraOn(false) }
  }, [webcamRef])

  const retakeSelfie = () => { setSelfieUrl(null); setCameraOn(true) }

  const submit = async () => {
    if (!position) { toast.error('GPS tidak tersedia'); return }
    setStep('submitting')
    try {
      const payload = {
        latitude: position.latitude,
        longitude: position.longitude,
        accuracy: position.accuracy,
        selfieUrl: selfieUrl || undefined,
        note: '',
        deviceInfo: navigator.userAgent.slice(0, 100),
      }
      const fn = action === 'checkin' ? attendanceApi.checkIn : attendanceApi.checkOut
      const res: any = await fn(payload)
      toast.success(res.data?.message || (action === 'checkin' ? 'Check-in berhasil!' : 'Check-out berhasil!'))
      await refetchToday()
      setSelfieUrl(null)
      setStep('done')
      setTimeout(() => setStep('idle'), 3000)
    } catch (e: any) {
      toast.error(e?.message || 'Gagal melakukan absensi')
      setStep('idle')
    }
  }

  const alreadyCompleted = today?.checkInTime && today?.checkOutTime

  return (
    <div className="p-4 max-w-md mx-auto space-y-4 animate-fade-in">
      {/* Greeting */}
      <div className="pt-2">
        <p className="text-sm" style={{ color:'var(--text-muted)' }}>Halo,</p>
        <h1 style={{ fontFamily:'var(--font-display)', fontSize:'1.4rem', fontWeight:800, color:'var(--text)' }}>
          {user?.fullName?.split(' ')[0]} 👋
        </h1>
        <p className="text-xs mt-0.5" style={{ color:'var(--text-faint)' }}>
          {user?.position} · {user?.department}
        </p>
      </div>

      {/* Live clock */}
      <div className="card p-5 flex items-center justify-between"
        style={{ background:'linear-gradient(135deg, var(--brand) 0%, #0d967e 100%)', border:'none' }}>
        <div>
          <p className="text-white/70 text-xs font-medium mb-1">Waktu Sekarang</p>
          <p style={{ fontFamily:'var(--font-mono)', fontSize:'2.2rem', fontWeight:700, color:'#fff', letterSpacing:'-0.02em' }}>
            {clock}
          </p>
          <p className="text-white/70 text-xs mt-1">{dayjs().format('dddd, DD MMMM YYYY')}</p>
        </div>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)' }}>
          <Clock size={26} color="#fff" />
        </div>
      </div>

      {/* Today status */}
      {today && (
        <div className="card p-4">
          <p className="text-xs font-semibold mb-3" style={{ color:'var(--text-faint)', letterSpacing:'0.08em' }}>
            STATUS HARI INI
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>Check-in</p>
              <p className="font-semibold" style={{ fontFamily:'var(--font-mono)', color:'var(--text)', fontSize:'1.1rem' }}>
                {today.checkInTime ? dayjs(today.checkInTime).format('HH:mm') : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>Check-out</p>
              <p className="font-semibold" style={{ fontFamily:'var(--font-mono)', color:'var(--text)', fontSize:'1.1rem' }}>
                {today.checkOutTime ? dayjs(today.checkOutTime).format('HH:mm') : '—'}
              </p>
            </div>
            <div>
              <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>Status</p>
              <StatusBadge status={today.status} />
            </div>
            {today.lateMinutes > 0 && (
              <div>
                <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>Keterlambatan</p>
                <p className="font-semibold" style={{ color:'#f59e0b' }}>{today.lateMinutes} menit</p>
              </div>
            )}
            {today.workDuration > 0 && (
              <div className="col-span-2">
                <p className="text-xs mb-1" style={{ color:'var(--text-muted)' }}>Durasi Kerja</p>
                <p className="font-semibold" style={{ color:'var(--brand)' }}>
                  {Math.floor(today.workDuration/60)} jam {today.workDuration%60} menit
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GPS step */}
      {(step === 'idle' || step === 'gps') && !alreadyCompleted && (
        <div className="card p-5 space-y-4">
          {/* Range info */}
          {rangeInfo && (
            <div className={`flex items-start gap-3 p-3 rounded-xl text-sm`}
              style={{
                background: rangeInfo.isInRange ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                border: `1px solid ${rangeInfo.isInRange ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
              }}>
              {rangeInfo.isInRange
                ? <CheckCircle size={18} style={{ color:'#10b981', flexShrink:0, marginTop:1 }} />
                : <AlertTriangle size={18} style={{ color:'#ef4444', flexShrink:0, marginTop:1 }} />}
              <div>
                <p style={{ color: rangeInfo.isInRange ? '#10b981' : '#ef4444', fontWeight:600 }}>
                  {rangeInfo.nearest?.name}
                </p>
                <p style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}>
                  {rangeInfo.message}
                </p>
              </div>
            </div>
          )}

          {gpsError && (
            <div className="flex items-start gap-3 p-3 rounded-xl text-sm"
              style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)' }}>
              <AlertTriangle size={18} style={{ color:'#ef4444', flexShrink:0 }} />
              <p style={{ color:'#ef4444' }}>{gpsError}</p>
            </div>
          )}

          <button onClick={checkGPS} disabled={gpsLoading || step === 'gps'}
            className="btn-brand w-full h-12 flex items-center justify-center gap-2">
            {step === 'gps' || gpsLoading
              ? <><Spinner size={18} /><span>Mendeteksi lokasi...</span></>
              : <><Navigation size={18} /><span>Deteksi Lokasi GPS</span></>}
          </button>

          <p className="text-center text-xs" style={{ color:'var(--text-faint)' }}>
            Pastikan GPS aktif dan izin lokasi diberikan
          </p>
        </div>
      )}

      {/* Camera step */}
      {step === 'camera' && (
        <div className="card p-4 space-y-3">
          <p className="text-sm font-semibold" style={{ color:'var(--text)', fontFamily:'var(--font-display)' }}>
            📸 Selfie Verifikasi
          </p>

          {!selfieUrl ? (
            <>
              {cameraOn && (
                <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio:'4/3' }}>
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{ facingMode:'user', width:640, height:480 }}
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay guide */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-40 h-52 rounded-full border-2 border-white/50" style={{ boxShadow:'0 0 0 9999px rgba(0,0,0,0.35)' }} />
                  </div>
                </div>
              )}
              <button onClick={captureSelfie}
                className="btn-brand w-full h-11 flex items-center justify-center gap-2">
                <Camera size={18} /> Ambil Foto
              </button>
            </>
          ) : (
            <>
              <div className="relative rounded-2xl overflow-hidden" style={{ aspectRatio:'4/3' }}>
                <img src={selfieUrl} alt="selfie" className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background:'#10b981', boxShadow:'0 2px 8px rgba(16,185,129,0.4)' }}>
                  <CheckCircle size={16} color="#fff" />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={retakeSelfie}
                  className="flex-1 h-10 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                  style={{ background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text-muted)' }}>
                  <RefreshCw size={14} /> Ulangi
                </button>
                <button onClick={submit}
                  className="btn-brand flex-[2] h-10 flex items-center justify-center gap-2">
                  <CheckCircle size={16} />
                  {action === 'checkin' ? 'Check-in Sekarang' : 'Check-out Sekarang'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Done state */}
      {step === 'done' && (
        <div className="card p-8 flex flex-col items-center gap-3 text-center animate-slide-up">
          <div className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background:'rgba(16,185,129,0.15)' }}>
            <CheckCircle size={32} style={{ color:'#10b981' }} />
          </div>
          <p className="text-lg font-bold" style={{ fontFamily:'var(--font-display)', color:'var(--text)' }}>
            {action === 'checkin' ? 'Check-in Berhasil!' : 'Check-out Berhasil!'}
          </p>
          <p className="text-sm" style={{ color:'var(--text-muted)' }}>
            {dayjs().format('HH:mm')} · {dayjs().format('DD MMMM YYYY')}
          </p>
        </div>
      )}

      {/* Already completed */}
      {alreadyCompleted && (
        <div className="card p-8 flex flex-col items-center gap-3 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background:'var(--brand-dim)' }}>
            <CheckCircle size={32} style={{ color:'var(--brand)' }} />
          </div>
          <p className="text-lg font-bold" style={{ fontFamily:'var(--font-display)', color:'var(--text)' }}>
            Absensi Selesai
          </p>
          <p className="text-sm" style={{ color:'var(--text-muted)' }}>
            Anda sudah check-in dan check-out hari ini 🎉
          </p>
          <p className="text-xs font-mono" style={{ color:'var(--text-faint)' }}>
            {dayjs(today.checkInTime).format('HH:mm')} → {dayjs(today.checkOutTime).format('HH:mm')}
            &nbsp;·&nbsp;{Math.floor(today.workDuration/60)}j {today.workDuration%60}m
          </p>
        </div>
      )}
    </div>
  )
}
