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
const youIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#22c55e;border:3px solid white;box-shadow:0 0 0 4px rgba(34,197,94,0.3)"></div>`,
  iconSize: [18,18], iconAnchor: [9,9],
})
interface Props { latitude: number; longitude: number; radius?: number }
export default function CheckInMap({ latitude, longitude, radius = 150 }: Props) {
  return (
    <MapContainer center={[latitude, longitude]} zoom={16} style={{ width:'100%', height:'100%' }} zoomControl={false}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Marker position={[latitude, longitude]} icon={youIcon}>
        <Popup><p style={{ fontSize:12, margin:0 }}>Posisi Anda</p></Popup>
      </Marker>
      <Circle center={[latitude, longitude]} radius={radius}
        pathOptions={{ color:'#22c55e', fillColor:'#22c55e', fillOpacity:0.1, weight:1.5 }} />
    </MapContainer>
  )
}
