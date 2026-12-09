# Floo — mobile client

A React Native + Expo app for a personalised news feed. You read short posts in a "For You" feed, like them, search, write your own posts and see your activity. Every action, down to how long a post stayed on screen, goes to the backend and shapes your next feed.

The backend and the recommendation engine live in a separate repository: [recommendations-api](https://github.com/yegordx/recommendations-api).

| Feed · Ukrainian | Search · Ukrainian | Profile · English | Analytics · English |
|---|---|---|---|
| <img src="docs/screenshots/feed-ua.png" width="200"> | <img src="docs/screenshots/search-ua.png" width="200"> | <img src="docs/screenshots/profile-en.png" width="200"> | <img src="docs/screenshots/analytics-en.png" width="200"> |

The interface switches between Ukrainian and English with the button in the header; posts stay in the language they were written in. Screenshots: web build with the Ukrainian demo data from the backend repository.

## Features

- **Feed** — the personal "For You" feed from `GET /api/recommendations/fyp`, with pull-to-refresh and paging; new users get trending posts until their profile builds up.
- **Implicit signals** — a view-time tracker reports how long each post was on screen (from 0.5 s, once per post per session).
- **Likes** — real like counts from the backend; a like is a signal for the recommender, taking it back only changes the screen.
- **Search** — text search over posts; the query itself is sent as an interest signal.
- **Create post** — write a post and add your own tags, with suggestions from existing tags.
- **Profile** — your posts, sign-out, language switch.
- **Analytics** — charts of your activity by type, top topics and activity by day.
- **Sign-up** — pick broad interest categories, which seed your first feed.
- **Two languages** — Ukrainian and English, switchable in the app.
- Swipe between tabs and a custom tab bar.

## How it connects

```mermaid
flowchart LR
    App["Floo<br/>(this repo)"] -->|"REST + JWT<br/>EXPO_PUBLIC_API_URL"| API["backend-api<br/>:5241"]
    API --> FYP["recommendation engine"]
    API --> DB[("PostgreSQL + pgvector")]
```

The app talks only to `backend-api`. The JWT is kept in AsyncStorage; when the backend rejects it (`401`), the app signs out and returns to the login screen.

## Setup

You need Node.js 20+, the [recommendations-api](https://github.com/yegordx/recommendations-api) backend running, and either Expo Go on a phone or an Android emulator / iOS simulator.

```bash
npm install
cp .env.example .env
```

Set `EXPO_PUBLIC_API_URL` in `.env` to an address the device can reach:

| Where the app runs | `EXPO_PUBLIC_API_URL` |
|---|---|
| iOS simulator on the same machine | `http://localhost:5241` |
| Android emulator | `http://10.0.2.2:5241` |
| Expo Go on a phone (same Wi-Fi) | `http://<your-computer-ip>:5241` |

## Run

```bash
npm start            # Expo dev server — scan the QR code with Expo Go
npm run android      # native build on an Android emulator / device
npm run ios          # native build on the iOS simulator (macOS only)
npm run web          # web preview (limited)
npx tsc --noEmit     # type-check
```

## Project layout

```
src/
  api/          backend calls: auth, posts, tags, interactions, analytics
  components/   PostCard, PostDetail, ScreenHeader, CustomTabBar, Avatar
  screens/      Feed, Search, CreatePost, Profile, Analytics, Login, Register
  navigation/   RootNavigator — auth stack ↔ main tabs
  store/        AuthContext, LanguageContext, TabSwipeContext
  hooks/        useViewTimeTracker
  constants/    colours, translations, types
docs/screenshots/  screenshots for this README
designs/        early design mockups
```

[CLAUDE.md](./CLAUDE.md) has the full backend API contract and the design-system reference.

## Tech stack

React Native 0.81, Expo SDK 54 (New Architecture), TypeScript, React Navigation 7 (native stack + material top tabs), Reanimated, Gesture Handler, react-native-gifted-charts, AsyncStorage.
