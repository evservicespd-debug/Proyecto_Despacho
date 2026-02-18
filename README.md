# Legal Case Manager - Despacho de Inmigración

Sistema integral de gestión de casos para despacho jurídico especializado en inmigración.
Bilingual (English/Spanish) case management system for immigration law practice.

## Features / Módulos

- **Lead Intake** - Capture and manage prospective clients with detailed case information
- **Client Management** - Full client profiles with case details, documents, and history
- **Contracts** - Bilingual contract generation with fee and payment plan management
- **Calendar & Alerts** - Color-coded events with automatic alert system (10d, 5d, 1d, same day)
  - Red: Court deadlines (motions, responses, appeals)
  - Orange: Hearings (Master, Individual, Bond)
  - Yellow: Client payment dates
  - Green: USCIS dates (biometrics, interviews)
  - Blue: Internal tasks / follow-up
- **To-Do List** - Task management with priority levels and deadline tracking
- **Dashboard** - Overview with metrics, upcoming events, and recent activity
- **Bilingual** - Full English/Spanish toggle throughout the application

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Database**: SQLite (dev) via Prisma ORM
- **Auth**: NextAuth.js with credentials provider
- **Forms**: React Hook Form + Zod validation

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed with sample data (optional)
npm run db:seed

# Start development server
npm run dev
```

The app will be available at http://localhost:3000

### Default Login (after seeding)

- **Email**: admin@despacho.com
- **Password**: password123

## Integration Setup (Optional)

### Dropbox

Set in `.env`:
```
DROPBOX_ACCESS_TOKEN=your_token
DROPBOX_APP_KEY=your_key
DROPBOX_APP_SECRET=your_secret
```

### Google Calendar

Set in `.env`:
```
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

### Google Sheets

Set in `.env`:
```
GOOGLE_SHEETS_PRIVATE_KEY=your_key
GOOGLE_SHEETS_CLIENT_EMAIL=your_email
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication
│   │   ├── leads/         # Leads CRUD
│   │   ├── events/        # Calendar events
│   │   ├── todos/         # Task management
│   │   ├── contracts/     # Contracts
│   │   └── dashboard/     # Dashboard data
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── dashboard/         # Dashboard
│   ├── leads/             # Lead management
│   ├── clients/           # Client management
│   ├── calendar/          # Calendar view
│   ├── todos/             # Task list
│   └── contracts/         # Contracts view
├── components/
│   ├── ui/                # Reusable UI components
│   └── layout/            # Layout components
├── lib/
│   ├── integrations/      # External API integrations
│   ├── auth.ts            # Auth configuration
│   ├── prisma.ts          # Database client
│   └── validations.ts     # Zod schemas
├── i18n/                  # Internationalization
│   ├── translations.ts    # EN/ES translations
│   └── LanguageContext.tsx # Language provider
└── types/                 # TypeScript declarations
```
