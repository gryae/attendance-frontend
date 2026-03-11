import { useState, useCallback } from 'react'

export interface GPSPosition {
  latitude: number; longitude: number; accuracy: number
}

export function useGPS() {
  const [position, setPosition] = useState<GPSPosition | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getPosition = useCallback((): Promise<GPSPosition> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('GPS tidak tersedia di browser ini'))
        return
      }
      setLoading(true); setError(null)
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const p = { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy }
          setPosition(p); setLoading(false); resolve(p)
        },
        (err) => {
          const msg = err.code === 1 ? 'Izin GPS ditolak. Aktifkan di pengaturan browser.'
            : err.code === 2 ? 'GPS tidak dapat mendeteksi lokasi Anda.'
            : 'GPS timeout. Coba lagi.'
          setError(msg); setLoading(false); reject(new Error(msg))
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
      )
    })
  }, [])

  return { position, loading, error, getPosition }
}
