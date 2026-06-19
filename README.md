# PalletIQ — Battery FIFO Management System

Production-ready web application for battery pallet FIFO (First-In-First-Out) inventory tracking, receipt, and issuance management.

**Client:** Hero · **Product:** PalletIQ · **Built by:** Care Yu Automation

## Stack

- **Backend:** Node.js + Express + Firebase Admin SDK (Firestore)
- **Frontend:** React 19 + Vite + Tailwind CSS 4 + TanStack Query
- **QR Scanning:** html5-qrcode (camera-based scan with manual fallback)

The frontend communicates exclusively through the Express API — no direct Firestore access.

## Quick Start

```bash
# From project root — starts Firestore emulator, backend, and frontend
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| **Hosted App** | https://palletiq-hero.web.app |
| **API (Cloud Run)** | https://palletiq-api-638172473826.asia-south1.run.app |
| **Local App** | http://localhost:5173 |
| **Firebase Console** | https://console.firebase.google.com/project/palletiq-hero |

### Production Firebase (default)

With `backend/.env` configured, start the app against real Firestore:

```bash
npm run dev
```

### Android App (Flutter)

```bash
cd mobile
flutter pub get
flutter run          # Run on connected Android device/emulator
flutter build apk    # Build release APK
```

The mobile app connects to the same production API at `https://palletiq-hero.web.app/api`.

```bash
npm run deploy          # Deploy API (Cloud Run) + frontend (Hosting)
npm run deploy:hosting  # Frontend only
npm run deploy:api      # API only
```

## Features

- **Receipt Entry** — QR camera scan, JSON paste, or manual battery ID entry
- **FIFO Queue** — Real-time dashboard with priority highlighting and stat cards
- **Issuance** — QR scan + FIFO enforcement with violation guidance
- **Reports** — Available, issued, and ageing reports with CSV export and search

## API

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/pallets` | Create pallet |
| GET | `/api/pallets?status=Available` | FIFO queue |
| POST | `/api/pallets/:palletId/issue` | Issue pallet (FIFO enforced) |
| GET | `/api/reports/available` | Available report |
| GET | `/api/reports/issued` | Issued report |
| GET | `/api/reports/ageing` | Ageing report |
