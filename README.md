# LastBite (Customer App)

React Native (Expo) customer mobile app for **LastBite** — discover nearby surplus food flash drops, reserve boxes, and claim them at the counter with a pickup pass.

## Features

- **Live Surplus Feed**: Polls `LastBiteBackend` every 3 seconds (plus pull-to-refresh) for newly published drops.
- **Category & Search Filtering**: Filter by `All`, `Bakery`, `Veg`, `Meals`, `Pasta`, `Dessert`, or search by store/item.
- **Map Discover View**: Interactive map view of participating local stores.
- **Reservation & Pickup Pass**: Reserve boxes, decrement live backend stock, and generate a `#LB-XXXX` pickup code + QR pass.
- **Orders & Impact Tracking**: Local persistence via `AsyncStorage` for customer profile, orders, and savings stats.

## Tech Stack

- **Framework**: Expo SDK 54 / React Native 0.81 / React 19
- **API Client**: [`src/services/api.js`](src/services/api.js) (auto-selects Fly.io production URL `https://lastbitebackend.fly.dev/api` with local fallbacks)
- **State & Storage**: React Context (`src/customer/CustomerContext.js`) + `@react-native-async-storage/async-storage`

## Running Locally

```bash
npm install
npx expo run:android --port 8082
```

## Building Standalone Release APK

```bash
cd android
./gradlew assembleRelease
```
