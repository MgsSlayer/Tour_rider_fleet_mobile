# Tour Rider Fleet — Mobile

The mobile app for **Tour Rider Fleet**, a party bus, limo and Sprinter rental business serving New York, New Jersey and Miami.

The first version is for the admin team. It lets them handle customer quote requests from a phone instead of the web dashboard. It uses the same backend as the Tour Rider website, so the website and the app always show the same data.

> **Status:** in active development. The project setup and Tour Rider theme are done. Admin sign-in and quote requests are next.

## Roadmap

- [x] Expo + TypeScript project with file-based routing
- [x] Tour Rider look and feel (dark theme, gold accent, Montserrat), matching the web admin
- [ ] Admin sign-in
- [ ] Quote requests list with filters
- [ ] Quote request details
- [ ] Actions on quote requests
- [ ] Payments

## Tech stack

| Area | Tools |
| --- | --- |
| App | [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19, TypeScript |
| Navigation | Expo Router (each file in `src/app/` is a screen) |
| Development | Expo Go on a real Android phone, with live reload |
| Builds | EAS Build (planned) for Android and iOS |
| Backend | The existing Tour Rider REST API (Node.js, Express, MongoDB), with JWT sign-in |

## Project structure

```
src/
├── app/            screens and navigation
│   ├── _layout.tsx   shared header, fonts and theme for every screen
│   └── index.tsx     home screen
├── constants/
│   └── theme.ts      colours, corner sizes and fonts
└── config.ts       backend address, read from .env
assets/             app icon and splash image
app.json            app name and settings
```

## Running it locally

You need:

- Node.js 22.13 or later
- The [Expo Go](https://expo.dev/go) app on your phone

Then:

```bash
npm install
cp .env.example .env   # then set EXPO_PUBLIC_API_BASE to the backend address
npx expo start
```

Scan the QR code with Expo Go (on Android) or the Camera app (on iPhone). If your phone can't reach your computer, for example when you develop inside WSL, use a tunnel instead. It needs a free Expo account, so log in first:

```bash
npx expo login
npx expo start --tunnel
```

The backend address is kept out of this repo. You need access to a Tour Rider backend to sign in.
