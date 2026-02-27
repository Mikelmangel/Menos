# Menos — Elimina tus malos hábitos

> **Menos** (Spanish for "less") is a full-stack app to help you reduce and eliminate bad habits through honest tracking, pattern recognition, and visual progress.

## Architecture

```
Menos/
├── apps/
│   ├── web/          # Next.js 15 — Web app + REST API backend
│   └── mobile/       # Expo 52 — React Native iOS & Android
├── packages/
│   ├── db/           # Prisma ORM + SQLite/PostgreSQL schema
│   └── types/        # Shared TypeScript types & Zod schemas
├── turbo.json
└── package.json
```

## Tech Stack

| Layer | Technology |
|---|---|
| Monorepo | Turborepo |
| Web | Next.js 15 (App Router) |
| Mobile | Expo SDK 52 + React Native |
| Database | Prisma + SQLite (dev) / PostgreSQL (prod) |
| Auth | NextAuth.js v5 (Auth.js) |
| Web UI | Tailwind CSS + custom components |
| Mobile UI | React Native StyleSheet |
| Charts | Recharts (web) |
| Validation | Zod |

## Features

- **Authentication**: Email/password sign up & sign in, Google OAuth (optional)
- **Habit Tracking**: Create, edit, archive, and delete bad habits
- **Occurrence Logging**: One-tap logging with trigger emotion & intensity
- **Analytics**: 30-day trend charts, streak tracking, trigger breakdown
- **Dashboard**: Quick overview of all habits with today's progress
- **Log History**: Full history of all occurrences grouped by day
- **Profile**: Edit name, view stats, delete account

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up the database

```bash
cd packages/db
npx prisma db push
npx ts-node prisma/seed.ts
```

### 3. Configure environment variables

```bash
# apps/web/.env.local (already created with defaults for development)
DATABASE_URL="file:../../packages/db/prisma/dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-here"
```

### 4. Run the web app

```bash
# From root:
npx turbo dev --filter=@repo/web

# Or from apps/web:
npm run dev
```

Web app runs at http://localhost:3000

### 5. Run the mobile app

```bash
# From apps/mobile:
npx expo start

# Scan the QR code with Expo Go on your phone
```

## Demo Account

After seeding, you can log in with:
- **Email**: demo@menos.app
- **Password**: password123

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /api/habits | List user's active habits |
| POST | /api/habits | Create new habit |
| GET | /api/habits/:id | Get single habit |
| PATCH | /api/habits/:id | Update habit |
| DELETE | /api/habits/:id | Delete habit |
| GET | /api/occurrences | List occurrences |
| POST | /api/occurrences | Log new occurrence |
| DELETE | /api/occurrences/:id | Delete occurrence |
| GET | /api/stats/:habitId | Get habit analytics |
| GET | /api/user/profile | Get user profile |
| PATCH | /api/user/profile | Update profile |
| DELETE | /api/user/profile | Delete account |
| POST | /api/register | Create new account |

## Mobile API Configuration

The mobile app connects to the Next.js web API. Edit `apps/mobile/.env.local`:

```bash
# For emulator (Android):
EXPO_PUBLIC_API_URL=http://10.0.2.2:3000

# For physical device (replace with your machine's IP):
EXPO_PUBLIC_API_URL=http://192.168.1.X:3000

# For iOS simulator:
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## Database

The app uses SQLite for development and can be switched to PostgreSQL for production by changing the `DATABASE_URL` environment variable.

```bash
# Development (SQLite)
DATABASE_URL="file:../../packages/db/prisma/dev.db"

# Production (PostgreSQL)
DATABASE_URL="postgresql://user:password@host:5432/menos"
```

## Deployment

### Web (Vercel)

1. Push to GitHub
2. Import in Vercel
3. Set environment variables (DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL)
4. Deploy

### Mobile (Expo)

```bash
cd apps/mobile
npx eas build --platform all
```
