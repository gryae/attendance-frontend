'use client'
import { MapContainer, TileLayer, Marker, Circle, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const locIcon = L.divIcon({
  className: '',
  html: `<div style="width:20px;height:20px;border-radius:50%;background:#22c55e;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
  iconSize: [20, 20], iconAnchor: [10, 10],
})

interface Props { locations: any[] }

export default function LocationsMap({ locations }: Props) {
  const center: [number, number] = locations.length
    ? [locations[0].latitude, locations[0].longitude]
    : [-6.2088, 106.8456]

  return (
    <MapContainer center={center} zoom={12} style={{ width: '100%', height: '100%' }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      {locations.filter(l => l.isActive).map((loc) => (
        <div key={loc.id}>
          <Marker position={[loc.latitude, loc.longitude]} icon={locIcon}>
            <Popup><strong style={{ fontSize: 13 }}>{loc.name}</strong><br /><small style={{ color: '#64748b' }}>{loc.address}</small><br /><small>Radius: {loc.radius}m</small></Popup>
          </Marker>
          <Circle center={[loc.latitude, loc.longitude]} radius={loc.radius}
            pathOptions={{ color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.1, weight: 2 }} />
        </div>
      ))}
    </MapContainer>
  )
}
