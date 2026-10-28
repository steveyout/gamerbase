# GamerBase 🎮⚡

> The definitive high-performance Gaming Intelligence Platform: Game Database (IMDb-style) + Hardware Compatibility Engine ("Can I Run It") + Crowdsourced Telemetry Benchmarks + UGC Community Optimization Boards + Precision Multi-Tool Calculators + DRM/Crack Preservation Tracker.

---

## 🚀 Key Platform Features

1. **Game Database & IGDB Integration**:
   - Comprehensive game catalog with IGDB v4 sync, release schedules, genres, and platforms.
   - Live search, filtering, and rich game detail pages with dual ratings (Critic Metascore + Gamer Community Score).

2. **Hardware Compatibility Engine ("Can I Run It")**:
   - Client-side WebGL canvas GPU probe (`WEBGL_debug_renderer_info`) with manual override.
   - Dynamic compatibility clearance algorithms comparing user CPU/GPU synthetic scores against minimum and recommended hardware tiers.

3. **Crowdsourced Telemetry Benchmarks**:
   - Real-world community FPS submissions with Average FPS, 1% Lows, and 0.1% Lows across 1080p, 1440p, and 4K presets.
   - Outlier detection and verified benchmark review workflows.

4. **Community Optimization Deck & Stutter Solutions**:
   - Reddit/StackOverflow hybrid community boards with verified solution flags.
   - User reputation system (+10 Rep on helpful reactions, +25 Rep on verified benchmarks).
   - Dynamic Rig Tags and Gamer Rank Tiers (*Rig Overlord*, *Silicon Master*, *Benchmark Architect*, *Telemetry Veteran*, *PC Rig Builder*).

5. **Hardware Multi-Tool Calculators**:
   - **Bottleneck Calculator**: IPC throughput analysis across CPU-bound, GPU-bound, and balanced gaming workloads.
   - **PSU Wattage Calculator**: Modern GPU microsecond transient spike buffers (10-20ms excursions) and capacitor aging margins.
   - **Display Bandwidth Calculator**: Pixel clocks, CVT-RB blanking, VESA DSC 3:1 compression, and HDMI 2.1 / DisplayPort 2.1 limits.

6. **DRM & Crack Tracker**:
   - Release tracking for Denuvo, VMProtect, and DRM-free preservation titles.

7. **Admin Portal & User Rig Dashboard**:
   - Role-Based Access Control (Admin, Moderator, User).
   - Hardware telemetry verification, user management, and broadcast notification systems.

---

## 🛠️ Tech Stack Architecture

### Frontend
- **Framework**: Next.js 16 (App Router, Turbopack, TypeScript)
- **Design System**: Material UI (MUI v6) with responsive Dark/Light gaming aesthetic
- **State & Data Fetching**: React Hook Form, Zod validation, Axios with dual client/server error mapping
- **Telemetry**: WebGL canvas hardware inspector

### Backend
- **Framework**: AdonisJS v6 (TypeScript, Node.js)
- **ORM & Validation**: Lucid ORM (MySQL under XAMPP / MariaDB), VineJS schema validation
- **Auth**: AdonisJS Auth with Opaque Access Tokens (`oat_...`), argon2 hashing, RBAC guards
- **Services**: IGDB/Twitch API, Redis/BullMQ worker queues, Cloudflare Turnstile CAPTCHA

---

## 📦 Project Structure

```
gamerbase/
├── backend/                # AdonisJS v6 REST API
│   ├── app/
│   │   ├── controllers/    # Admin, Auth, Benchmarks, Community, Games, Hardware, etc.
│   │   ├── models/         # Lucid ORM Models (User, Game, Benchmark, Hardware, etc.)
│   │   ├── validators/     # VineJS Schemas with Database Uniqueness Rules
│   │   └── middleware/     # Auth, RBAC Role Guard, Rate Limiting, Turnstile
│   ├── config/             # Database, Cors, Hash, Auth configurations
│   ├── database/           # Migrations & Seeders
│   └── start/              # Routes & Kernel
├── frontend/               # Next.js 16 App Router UI
│   ├── app/                # Pages: /games, /benchmarks, /community, /calculators, /dashboard
│   ├── components/         # Reusable MUI Components, Hardware Probes, Ad Slots
│   ├── layouts/            # MainLayout, DashboardLayout, AuthLayout, MobileBottomBar
│   ├── sections/           # Modular View Sections (Auth, Community, Calculators)
│   └── utils/              # API Client, Axios Error Interceptor
└── package.json            # Root workspace scripts (pnpm)
```

---

## 🚦 Getting Started

### Prerequisites
- Node.js >= 20.x
- pnpm >= 9.x
- MySQL (via XAMPP on port 3306)

### 1. Installation
Clone the repository and install all dependencies:
```bash
git clone https://github.com/steveyout/gamerbase.git
cd gamerbase
pnpm install
```

### 2. Environment Configuration
Copy the example environment files:
```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```
Ensure your MySQL database `gamerbase` is created in phpMyAdmin / MySQL CLI.

### 3. Database Migration & Seeders
```bash
cd backend
node ace migration:run
node ace db:seed
```

### 4. Running the Development Servers
From the root directory:
```bash
# Run both frontend & backend concurrently:
pnpm dev

# Or run individually:
pnpm --filter backend dev    # http://localhost:3333
pnpm --filter frontend dev   # http://localhost:3032
```

---

## 🛡️ License
Private / Proprietary. All rights reserved.
