# 🗺️ FieldTrack — NextJS Frontend

GPS-based field worker attendance system frontend. Industrial-utilitarian design with dark/light mode.

## 🏗️ Pages

### 👨‍💼 Admin (requires ADMIN/SUPERVISOR role)
| Route | Description |
|-------|-------------|
| `/dashboard` | Real-time overview, live field map, trend chart, activity feed |
| `/locations` | Geofence location CRUD with map visualization |
| `/users` | Employee management with search & filters |
| `/leaves` | Leave request review & approval |

### 📱 Employee (mobile-optimized)
| Route | Description |
|-------|-------------|
| `/checkin` | GPS check-in/out with camera selfie & geofence validation |
| `/history` | Monthly attendance history with stats |
| `/leave-request` | Submit & track leave requests |
| `/profile` | User profile info |

## 🚀 Quick Start

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Runs at: `http://localhost:3000`

## 🎨 Design System

- **Aesthetic**: Industrial/utilitarian — field worker context
- **Fonts**: Barlow Condensed (display) + DM Sans (body) + JetBrains Mono (code)
- **Colors**: Field green `#22c55e` accent on slate steel palette
- **Themes**: Dark (default) + Light, toggle in header
- **Motion**: Slide-up/fade-in on page transitions, live ping dot for real-time

## 🔌 Real-time Features

- WebSocket via Socket.io — connects automatically on admin layout
- Live field map auto-updates when employees check in
- Toast notifications for every check-in/out event
- Online user counter in header

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `next` 14 | Framework with App Router |
| `react-leaflet` | Interactive maps |
| `recharts` | Attendance trend chart |
| `socket.io-client` | Real-time updates |
| `zustand` | Auth state management |
| `react-hot-toast` | Toast notifications |
| `next-themes` | Dark/light theme |
| `date-fns` | Date formatting |
| `react-webcam` | Selfie capture |

## 🗂️ Project Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout + ThemeProvider + Toaster
│   ├── page.tsx             # Redirect to /login
│   ├── login/page.tsx       # Login page
│   ├── (admin)/
│   │   ├── layout.tsx       # Sidebar + header + WebSocket
│   │   ├── dashboard/       # Main dashboard
│   │   ├── locations/       # Geofence management
│   │   ├── users/           # Employee management
│   │   └── leaves/          # Leave approvals
│   └── (employee)/
│       ├── layout.tsx       # Mobile header + bottom nav
│       ├── checkin/         # GPS check-in/out
│       ├── history/         # Attendance history
│       ├── leave-request/   # Leave submission
│       └── profile/         # User profile
├── components/
│   ├── admin/
│   │   ├── LiveMap.tsx      # Real-time field map (Leaflet)
│   │   └── LocationsMap.tsx # Geofence zones map
│   └── employee/
│       └── CheckInMap.tsx   # Check-in position map
├── hooks/
│   ├── useGPS.ts            # GPS position hook
│   └── useRealtime.ts       # WebSocket hook
├── lib/
│   └── api.ts               # Axios + auto-refresh interceptor
├── store/
│   └── auth.store.ts        # Zustand auth store with persist
└── styles/
    └── globals.css          # Design tokens + component utilities
```
