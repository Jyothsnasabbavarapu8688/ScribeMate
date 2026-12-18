# ScribeMate — An Inclusive Assistance and Volunteer Matching Platform

Tagline: **"Find the Right Assistance, at the Right Time."**

ScribeMate connects beneficiaries who require examination scribes, document reading, form filling, hospital accompaniment, or everyday support with verified volunteers, authorized caregivers, and institutions.

## Tech Stack

- **React 18 + Vite**
- **Tailwind CSS**
- **React Router DOM**
- **Framer Motion** (respecting Reduced Motion preferences)
- **Lucide React**
- **React Hook Form + Zod**
- **Recharts**
- **i18next / react-i18next** (English & Telugu)
- **Web Speech API** (Speech-to-Text booking + Text-to-Speech accessibility controls)
- **Firebase SDK** (Auth, Firestore, Storage, Cloud Functions ready)

## Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (optional — runs in clearly-labeled **Demo Mode** with synthetic data by default):
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_FIREBASE_*` values and set `VITE_USE_DEMO_MODE=false` when connecting a live Firebase project.

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Automated Testing

Run unit, role workflow, i18n, and `axe-core` WCAG accessibility tests:
```bash
npm test
```

## Architecture Overview

- `src/components/ui` — Reusable accessible UI primitives (Button, Card, Input, Modal, StatusBadge, Table, CalendarView)
- `src/components/accessibility` — Always-available WCAG 2.2 AA Accessibility Panel & triggers
- `src/features/auth` — Login, Registration (Beneficiary, Volunteer, Caregiver, Institution), Forgot/Reset Password, Email Verification, Complete Profile
- `src/features/beneficiary` — Beneficiary Dashboard & 6-step Assistance Booking Wizard (with Voice Input fallback)
- `src/features/matching` — Smart Volunteer Matching interface with privacy masking & authority disclaimers
- `src/features/requests` — Accessible visual Request Tracking timeline & status history
- `src/features/volunteer` — Volunteer Dashboard, Availability Calendar, Document Verification, Training
- `src/features/caregiver` — Consent-bounded Caregiver Dashboard
- `src/features/institution` — Institution Scribe Panel & Approval Queue
- `src/features/admin` — Administrator Analytics, Exam Rules, Audit Logs & Governance
- `src/services` — Firebase SDK initialization, collection constants, and Demo Mode service abstraction
