# PalletIQ — Android App

Flutter Android application for Battery Pallet FIFO Management. Mirrors the web app design and flow.

## Features

- **Receipt Entry** — QR camera scan, JSON paste, or manual battery entry
- **FIFO Queue** — oldest-first dashboard with priority card
- **Inventory** — full stock view with expandable battery IDs
- **Issuance** — FIFO-enforced pallet issuance with QR scan
- **Reports** — Available, Issued, and Ageing tabs
- **Activity Log** — audit trail with filters

## Setup

```bash
flutter pub get
```

## Run

```bash
# Connected Android device or emulator
flutter run

# With local backend
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3001/api
```

## Build APK

```bash
flutter build apk --release
# Output: build/app/outputs/flutter-apk/app-release.apk
```

## API

Default production API: `https://palletiq-hero.web.app/api`

Override with `--dart-define=API_BASE_URL=<url>` at build/run time.

## Branding

- Client: Hero logo
- Product: PalletIQ (Hero red `#ED1C24`)
- Built by: Care Yu Automation
