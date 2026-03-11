'use client'
import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const userIcon = (name: string) => L.divIcon({
  className: '',
  html: `<div style="
    width:34px;height:34px;border-radius:50%;
    background:linear-gradient(135deg,#22c55e,#16a34a);
    border:2px solid white;
    display:flex;align-items:center;justify-content:center;
    color:white;font-weight:700;font-size:13px;
    box-shadow:0 2px 8px rgba(0,0,0,0.3);
    font-family:sans-serif;
  ">${name?.[0] ?? '?'}</div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
})

function AutoFit({ users }: { users: any[] }) {
  const map = useMap()
  useEffect(() => {
    if (!users.length) return
    const pts = users.filter(u => u.latitude && u.longitude)
      .map(u => [u.latitude, u.longitude] as [number, number])
    if (pts.length === 1) { map.setView(pts[0], 15); return }
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40] })
  }, [users.length])
  return null
}

interface Props {
  users?: any[]
  staticUsers?: any[]
  fieldLocations?: any[]
}

export default function LiveMap({ users = [], staticUsers = [], fieldLocations = [] }: Props) {
  const mergedUsers = [...(users || []), ...(staticUsers || []), ...(fieldLocations || [])]
  const normalizedUsers = mergedUsers.map((u: any, idx: number) => ({
    id: u.id || u.userId || `live-${idx}`,
    name: u.name || u.userName || 'Unknown',
    employeeId: u.employeeId || '-',
    location: u.location || u.locationName || '-',
    checkInTime: u.checkInTime,
    latitude: u.latitude,
    longitude: u.longitude,
  }))

  const defaultCenter: [number, number] = [-6.2088, 106.8456]
  const hasUsers = normalizedUsers.some((u) => u.latitude && u.longitude)

  return (
    <MapContainer
      center={defaultCenter}
      zoom={13}
      style={{ width: '100%', height: '100%' }}
      zoomControl={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {hasUsers && <AutoFit users={normalizedUsers} />}
      {normalizedUsers.filter((u) => u.latitude && u.longitude).map((user) => (
        <Marker
          key={user.id}
          position={[user.latitude, user.longitude]}
          icon={userIcon(user.name)}
        >
          <Popup>
            <div style={{ minWidth: 160, fontFamily: 'sans-serif' }}>
              <p style={{ fontWeight: 700, marginBottom: 4 }}>{user.name}</p>
              <p style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>{user.employeeId}</p>
              <p style={{ fontSize: 11, color: '#64748b' }}>📍 {user.location}</p>
              <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                {user.checkInTime ? `Masuk: ${new Date(user.checkInTime).toLocaleTimeString('id-ID', {hour:'2-digit',minute:'2-digit'})}` : ''}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
      {!hasUsers && (
        <Marker position={defaultCenter}>
          <Popup>Kantor Pusat</Popup>
        </Marker>
      )}
    </MapContainer>
  )
}
