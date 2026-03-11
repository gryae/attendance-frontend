import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import Cookies from 'js-cookie'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

export interface RealtimeEvent {
  type: string
  [key: string]: any
}

export function useRealtime(onUpdate?: (event: RealtimeEvent) => void) {
  const socketRef = useRef<Socket | null>(null)
  const [connected, setConnected] = useState(false)
  const [onlineCount, setOnlineCount] = useState(0)

  useEffect(() => {
    const token = Cookies.get('access_token')
    if (!token) return

    const socket = io(`${WS_URL}/attendance`, {
      auth: { token },
      transports: ['websocket'],
      reconnectionDelay: 2000,
    })

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('online:count')
    })

    socket.on('disconnect', () => setConnected(false))
    socket.on('attendance:update', (data) => onUpdate?.(data))
    socket.on('online:count', ({ count }) => setOnlineCount(count))
    socket.on('live:refresh', () => onUpdate?.({ type: 'REFRESH' }))

    socketRef.current = socket
    return () => {
      socket.disconnect()
    }
  }, [onUpdate])

  const trackUser = (userId: string) => socketRef.current?.emit('track:user', { targetUserId: userId })
  const sendLocation = (lat: number, lng: number, accuracy: number) =>
    socketRef.current?.emit('location:update', { latitude: lat, longitude: lng, accuracy })

  return { connected, onlineCount, trackUser, sendLocation }
}

export function useRealtimeAttendance() {
  const [lastEvent, setLastEvent] = useState<RealtimeEvent | null>(null)
  const [fieldLocations, setFieldLocations] = useState<any[]>([])
  const [connected, setConnected] = useState(false)
  const [onlineCount, setOnlineCount] = useState(0)

  useEffect(() => {
    const token = Cookies.get('access_token')
    if (!token) return

    const socket = io(`${WS_URL}/attendance`, {
      auth: { token },
      transports: ['websocket'],
      reconnectionDelay: 2000,
    })

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('online:count')
    })

    socket.on('disconnect', () => setConnected(false))

    socket.on('attendance:update', (event) => {
      setLastEvent(event)
    })

    socket.on('live:refresh', () => {
      setLastEvent({ type: 'REFRESH', timestamp: new Date().toISOString() })
    })

    socket.on('field:location', (payload) => {
      setFieldLocations((prev) => {
        const next = [...prev]
        const idx = next.findIndex((x: any) => x.userId === payload.userId)
        if (idx >= 0) next[idx] = payload
        else next.push(payload)
        return next.slice(-100)
      })
    })

    socket.on('online:count', ({ count }) => setOnlineCount(count))

    return () => {
      socket.disconnect()
    }
  }, [])

  return { connected, onlineCount, lastEvent, fieldLocations }
}
