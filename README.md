# 🛡️ SafeStay — AI-Powered Crisis Bridge

> A production-quality hotel emergency management platform with AI triage, real-time escalation, and multi-role interfaces.

![Dashboard Preview](https://img.shields.io/badge/Dashboard-React%20%2B%20Vite-blue?style=flat-square) ![Flutter](https://img.shields.io/badge/Mobile-Flutter%203.x-02569B?style=flat-square) ![AI](https://img.shields.io/badge/AI-Gemini%201.5%20Flash-orange?style=flat-square) ![Firebase](https://img.shields.io/badge/Backend-Firebase-yellow?style=flat-square)

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Prerequisites](#-prerequisites)
3. [Project Structure](#-project-structure)
4. [Running the Dashboard](#-1-coordinator-dashboard-web)
5. [Running the Guest App](#-2-guest-mobile-app-flutter)
6. [Running the Staff App](#-3-staff-mobile-app-flutter)
7. [Firebase Setup (Production)](#-firebase-setup-for-production)
8. [Deploying Cloud Functions](#-deploying-cloud-functions)
9. [Demo Credentials](#-demo-credentials)
10. [Troubleshooting](#-troubleshooting)

---

## 🏗️ Project Overview

SafeStay has **3 runnable applications** and a **backend**:

| App | Tech | Who uses it | How to run |
|-----|------|-------------|------------|
| **Coordinator Dashboard** | React + Vite + Tailwind | Hotel admin/ops center | `npm run dev` |
| **Guest App** | Flutter | Hotel guests | `flutter run` |
| **Staff App** | Flutter | Nurses, security, maintenance | `flutter run` |
| **Cloud Functions** | Firebase Functions + Gemini AI | Backend (auto-runs) | `firebase deploy` |

> **Good News:** The dashboard works entirely offline with mock data. No Firebase account needed to demo it.

---

## ✅ Prerequisites

Install these tools before starting:

### 1. Node.js (for Dashboard)
- Download from: https://nodejs.org
- Recommended version: **Node.js 18 or 20 LTS**
- Verify: `node --version`

### 2. Flutter SDK (for mobile apps)
- Download from: https://flutter.dev/docs/get-started/install/windows
- Recommended version: **Flutter 3.19+**
- After installing, run: `flutter doctor` and fix any ❌ issues shown
- Verify: `flutter --version`

### 3. Git (optional, for cloning)
- Download from: https://git-scm.com

### 4. Android Studio / Physical Device (optional, for Android)
- If running on a **physical phone**: enable USB Debugging on the phone
  - Go to **Settings → About Phone → tap Build Number 7 times** to enable Developer Mode
  - Then go to **Settings → Developer Options → enable USB Debugging**
- Connect via USB and run: `flutter devices` — your phone should appear

### 5. Google Chrome (for running Flutter as web)
- Download from: https://www.google.com/chrome

---

## 📁 Project Structure

```
StaySafeA/
├── dashboard/              ← Web coordinator app (React)
│   ├── src/
│   │   ├── components/     ← UI components
│   │   ├── pages/          ← 5 dashboard pages
│   │   ├── store/          ← Zustand state
│   │   ├── lib/            ← Types & utilities
│   │   └── data/           ← Mock incident data
│   ├── package.json
│   └── vite.config.ts
│
├── apps/
│   ├── guest-app/          ← Flutter guest mobile app
│   │   ├── lib/
│   │   │   ├── main.dart
│   │   │   ├── screens/    ← 8 screens
│   │   │   ├── widgets/
│   │   │   └── theme/
│   │   └── pubspec.yaml
│   │
│   └── staff-app/          ← Flutter staff mobile app
│       ├── lib/
│       │   ├── main.dart
│       │   ├── screens/    ← 4 screens
│       │   └── theme/
│       └── pubspec.yaml
│
├── functions/              ← Firebase Cloud Functions (AI backend)
│   └── src/index.ts
│
├── shared/                 ← Shared TypeScript types
├── schema/                 ← Firestore database schema
├── firestore.rules         ← Security rules
└── README.md
```

---

## 🌐 1. Coordinator Dashboard (Web)

This runs entirely in the browser with realistic mock data. **No Firebase needed.**

### Steps

```bash
# Step 1: Go to the dashboard folder
cd StaySafeA/dashboard

# Step 2: Install dependencies
npm install

# Step 3: Start the dev server
npm run dev
```

### Open in browser
```
http://localhost:5173
```

### Login
- **Email:** anything (e.g. `admin@hotel.com`)
- **Password:** anything (e.g. `demo123`)

### What you can do
| Feature | How to test |
|---------|------------|
| View live incidents | Opens by default — 5 incidents shown |
| Open incident detail | Click any incident card → right drawer opens |
| Resolve an incident | Open drawer → click Resolve → add notes → confirm |
| Force escalate | Open drawer → click Escalate |
| Reassign to staff | Open drawer → click Reassign → select staff |
| Filter by status/type | Use the chips above the incident list |
| Search | Type room number or crisis type in top search bar |
| View analytics | Click **Analytics** in left sidebar |
| View staff board | Click **Staff** in left sidebar |
| View audit trail | Click **Audit Log** in left sidebar |
| Change settings | Click **Settings** in left sidebar |
| Collapse sidebar | Click the `‹` arrow at the bottom of the sidebar |

---

## 📱 2. Guest Mobile App (Flutter)

### Option A — Run in Chrome (easiest, no device needed)

```bash
# Step 1: Go to guest app folder
cd StaySafeA/apps/guest-app

# Step 2: Generate web platform files (one-time)
flutter create . --platforms web

# Step 3: Install packages
flutter pub get

# Step 4: Run in Chrome
flutter run -d chrome
```

### Option B — Run on Android Phone

> Make sure USB Debugging is enabled and the phone is connected via USB.

```bash
# Step 1: Go to guest app folder
cd StaySafeA/apps/guest-app

# Step 2: Generate Android platform files (one-time)
flutter create . --platforms android

# Step 3: Install packages
flutter pub get

# Step 4: Check your device ID
flutter devices
# Look for your phone in the list and copy its ID (e.g. a9d37922)

# Step 5: Run on your phone
flutter run -d YOUR_DEVICE_ID
```

### Option C — Run on Windows Desktop

```bash
cd StaySafeA/apps/guest-app
flutter create . --platforms windows
flutter pub get
flutter run -d windows
```

### Guest App Screens (flow)
```
Splash Screen
    ↓
Room Link (enter hotel room code: any 4+ digits)
    ↓
Home — SOS Button Screen
    ↓ (press SOS / Voice / Text)
AI Companion Chat
    ↓
Live Status (track responder)
    ↓
Feedback (rate experience)
```

---

## 👷 3. Staff Mobile App (Flutter)

### Option A — Run in Chrome

```bash
# Step 1: Go to staff app folder
cd StaySafeA/apps/staff-app

# Step 2: Generate web platform files (one-time)
flutter create . --platforms web

# Step 3: Install packages
flutter pub get

# Step 4: Run in Chrome
flutter run -d chrome
```

### Option B — Run on Android Phone

```bash
cd StaySafeA/apps/staff-app

# Generate Android files (one-time)
flutter create . --platforms android

flutter pub get

# Check device list
flutter devices

# Run on phone
flutter run -d YOUR_DEVICE_ID
```

### Staff App Demo Login
- **Email:** `sarah.mitchell@grandmeridian.com`
- **Password:** `demo123`

### Staff App Screens (flow)
```
Login Screen
    ↓
Incidents List (see critical alerts, live incident cards)
    ↓ (tap any incident)
Incident Detail (AI brief, timeline, advance status)
    ↓ (tap profile icon)
Profile (stats, availability toggle, sign out)
```

---

## 🔥 Firebase Setup (for Production)

> Skip this section if just demoing locally — the dashboard and apps work without Firebase.

### 1. Create a Firebase project
1. Go to https://console.firebase.google.com
2. Click **Add Project** → name it `safestay-prod`
3. Enable **Firestore Database** (start in test mode)
4. Enable **Authentication** → Email/Password
5. Enable **Cloud Messaging** (for push notifications)

### 2. Install Firebase CLI
```bash
npm install -g firebase-tools
firebase login
```

### 3. Initialize Firebase in the project
```bash
cd StaySafeA
firebase init
# Select: Firestore, Functions, Hosting
# Use existing project: safestay-prod
```

### 4. Add Firebase config to the dashboard
Create `dashboard/src/lib/firebase.ts`:
```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
```

### 5. Add `google-services.json` to Flutter apps
- Download from Firebase Console → Project Settings → Android App
- Copy to `apps/guest-app/android/app/google-services.json`
- Copy to `apps/staff-app/android/app/google-services.json`

---

## ☁️ Deploying Cloud Functions

The AI triage engine, escalation system, and push notifications run as Firebase Cloud Functions.

### 1. Set your Gemini API key
Get a free key from: https://aistudio.google.com/app/apikey

```bash
cd StaySafeA/functions

# Set the API key as a secret
firebase functions:secrets:set GEMINI_API_KEY
# Paste your key when prompted
```

### 2. Install and build
```bash
cd StaySafeA/functions
npm install
npm run build
```

### 3. Deploy
```bash
firebase deploy --only functions
```

### 4. Deploy Firestore security rules
```bash
firebase deploy --only firestore:rules
```

### What each function does
| Function | Trigger | Purpose |
|----------|---------|---------|
| `onIncidentCreated` | New Firestore document | AI triage via Gemini 1.5 Flash, FCM push to staff |
| `onEscalationQueued` | Escalation queue write | Auto-escalate if staff don't respond in time |
| `acknowledgeIncident` | HTTP call from staff app | Update incident status, trigger analytics |
| `aiCompanionChat` | HTTP call from guest app | Gemini-powered companion chat |
| `onStaffStatusUpdate` | HTTP call from staff app | Real-time GPS & availability sync |

---

## 🔑 Demo Credentials

| App | Email | Password |
|-----|-------|----------|
| Dashboard | any email | any password |
| Staff App | `sarah.mitchell@grandmeridian.com` | `demo123` |
| Guest App | N/A (room code: any 4+ digit number) | N/A |

---

## 🛠️ Troubleshooting

### Dashboard won't start
```bash
# Make sure you're in the right folder
cd StaySafeA/dashboard

# Try deleting node_modules and reinstalling
Remove-Item -Recurse -Force node_modules
npm install
npm run dev
```

### Flutter: "No supported devices found"
```bash
# List available devices
flutter devices

# Run on Chrome if no phone detected
flutter run -d chrome

# Run on Windows desktop
flutter run -d windows
```

### Flutter: "AndroidManifest.xml not found"
```bash
# Generate Android platform files first (run from inside the app folder)
flutter create . --platforms android
flutter pub get
flutter run -d YOUR_DEVICE_ID
```

### Flutter: "Could not find package" error
```bash
flutter pub get
flutter clean
flutter pub get
```

### Flutter: build errors after `flutter clean`
```bash
flutter upgrade        # Update Flutter SDK
flutter pub upgrade    # Update packages
flutter run -d chrome  # Try web first (most compatible)
```

### Port 5173 already in use
```bash
# Kill whatever is using port 5173
npx kill-port 5173
npm run dev
```

### Chrome doesn't open automatically (Flutter web)
Manually navigate to the URL printed in the terminal, e.g.:
```
http://localhost:XXXXX
```

---

## 🎨 Tech Stack Summary

| Layer | Technology |
|-------|------------|
| Web Dashboard | React 18, Vite, Tailwind CSS v4, Recharts, Zustand, Lucide Icons |
| Mobile Apps | Flutter 3.x, Dart, Riverpod, GoRouter, Google Fonts |
| AI Engine | Google Gemini 1.5 Flash (structured JSON triage + chat) |
| Backend | Firebase Cloud Functions v2 (Node.js 20) |
| Database | Cloud Firestore (NoSQL, real-time) |
| Auth | Firebase Authentication |
| Push Notifications | Firebase Cloud Messaging (FCM) |
| State Management (web) | Zustand |
| State Management (mobile) | Flutter Riverpod |

---

## 📞 Support

If you hit any issue not covered here, check the error message carefully and:
1. Make sure all prerequisites are installed (`node --version`, `flutter doctor`)
2. Make sure you're in the correct directory before running commands
3. Try `flutter clean && flutter pub get` for Flutter issues
4. Try deleting `node_modules` and running `npm install` for dashboard issues
