# Happy Kids Academy

A modern, accessible, offline-capable web rebuild of the "Happy Kids Academy" Android app, built with Next.js (App Router), TypeScript (strict), Tailwind CSS v4, Zustand, Framer Motion, and Recharts.

See [`MIGRATION_PLAN.md`](./MIGRATION_PLAN.md) for the full architecture, content inventory, and design decisions behind this rebuild.

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the local dev server |
| `pnpm build` | Production build (static export of every route) |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint (flat config, `eslint-config-next`) |
| `pnpm typecheck` | `tsc --noEmit` in strict mode |

Run `pnpm lint` and `pnpm typecheck` before committing — both must be clean.

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19
- **Language:** TypeScript, `strict: true`, `noUncheckedIndexedAccess: true`
- **Styling:** Tailwind CSS v4 (CSS-first `@theme` config in `src/app/globals.css`), OKLCH color tokens, light/dark themes via `next-themes`
- **UI primitives:** Hand-built, shadcn/ui-style components on Radix UI primitives (`src/components/ui`)
- **State:** Zustand, persisted to `localStorage` (`src/store`)
- **Animation:** Framer Motion (confetti, feedback toasts)
- **Charts:** Recharts (parent dashboard)
- **Icons:** lucide-react
- **Package manager:** pnpm

## Project structure

```
src/
├─ app/            # Routes (App Router), metadata, sitemap, robots, manifest
├─ components/
│  ├─ ui/          # Reusable primitives: Button, Card, Dialog, Switch, Tabs, Tooltip…
│  └─ shared/      # App chrome: header, nav, breadcrumbs, feedback toast, confetti…
├─ features/       # Feature-based modules: home, learn, quiz, games/*, rewards,
│                    brain (Brain Gym puzzles), parent-dashboard, study-coach, settings, writing-practice
├─ data/categories/  # The 13 learning categories, ported from the Android source
├─ store/          # Zustand stores (progress, settings, study coach)
├─ lib/            # navigation (Back trail, titles), speech, audio (Web Audio effects), haptics,
│                    quiz generators, SEO helpers
├─ types/          # Shared TypeScript types
└─ hooks/          # Cross-feature React hooks
```

## 3D look

Wrap any emoji in `<Emoji>` (`components/shared/emoji.tsx`) to draw it as a 3D picture from `public/images/emoji` (Microsoft Fluent Emoji, MIT licensed). Emoji without a picture fall back to plain text. **Never use a look-alike emoji in a lesson:** if no emoji really shows the thing, add an SVG to `public/images/pictures`, list it in `lib/ui/pictures.ts`, and write it as `:yak:` wherever an emoji can go. The blocks, panels, tilt and floating pictures are the `block-3d`, `panel-3d`, `tilt-3d` and `float-3d` classes in `globals.css`.

## Navigation

- Phones get four bottom tabs (`components/shared/bottom-nav.tsx`), hidden inside activities; `TopNav` in the header takes over from `md` up.
- The on-screen Back button and Android's hardware Back share one rule, `lib/navigation/trail.ts`: close an open popup; inside a lesson, quiz or game ask "keep going or go back?" and then return to the list it was started from; elsewhere go one screen back; on Home minimize the app. Result screens set `data-activity-done` to skip the question. Don't use raw `history.back()`; it can loop.
- All platforms use client-side transitions. If the WebView reloads at an extensionless URL, `useRecoverExtensionlessUrl` swaps in the matching `.html` file.

## Daily play

| What | Where | Good to know |
| --- | --- | --- |
| Pet buddy | `/pet`, `lib/pet` | Grows with finished activities. Never gets sad or hungry. |
| Surprise box, sticker book | `/stickers`, `lib/stickers` | At most two stickers a day, never a repeat. |
| Today's Adventure | `lib/adventure` | Learn, play, think. Picked from the date, so it's the same all day. |
| Themes and festivals | `lib/themes/themes.ts` | **Diwali and Holi dates run to 2030, Eid to 2028.** Add new ones there. |
| My World | `/world`, `lib/world` | Coins buy things for the hills behind every screen. |
| Bedtime stories | `/bedtime`, `lib/bedtime/stories.ts` | Always dark; no coins or sound effects. |
| Child profiles | `/children`, `lib/children/child-storage.ts` | See below. |
| Certificate | `/rewards/certificate`, `lib/rewards/certificate.ts` | From 15 stars. Save or print. |
| Time limit, parent reminder | Settings, `features/parent-controls` | Behind the grown-up question. |

**Saving something per child:** pass `childStorage("hka-…")` to zustand's `persist`, add the name to
`CHILD_STORE_NAMES`, and add its reset to `store/reset-child-progress.ts`. Settings shared by the whole
phone use plain `persist`.

**Buttons:** use `<Button>` with no `size`; it's the one size for the whole app. `size="sm"` is for minor controls.

## Content fidelity

All learning content (26 letters, 100 numbers, 43 math facts, 10 shapes, 10 colors, 50 animals,
30 birds, 30 fruits, 30 vegetables, 20 vehicles, 20 body parts, 49 Gujarati letters, 49 Hindi
letters) is ported 1:1 from the original Android `EnhancedLearningView.java`. See §1.3 of the
migration plan for the full inventory and any intentional improvements over the original.

## Deployment

The website is a static export (`out/`) hosted on Cloudflare Pages, in the project
`happy-kids-academy` ([`wrangler.jsonc`](./wrangler.jsonc)). Response headers are in
[`public/_headers`](./public/_headers).

```bash
npm run deploy           # build and publish to the live site
npm run deploy:preview   # build and publish to a separate preview link
```

Both publish whatever is in your working folder, whichever Git branch you are on.

**First time only:**

```bash
npx wrangler@4.177.0 login
npx wrangler@4.177.0 pages project create happy-kids-academy --production-branch=main
```

**Domain:** `playfantacy.com` uses GoDaddy's DNS. In Cloudflare, open the Pages project → Custom
domains and add `happykidsacademy.playfantacy.com` first. Then, in GoDaddy, point the
`happykidsacademy` CNAME at the project's `pages.dev` address. Doing it in the other order gives a
522 error.

`NEXT_PUBLIC_*` values are read from your local `.env` at build time. Set `NEXT_PUBLIC_SITE_URL` to
the production domain so metadata, `sitemap.xml`, and `robots.txt` emit the correct absolute URLs.

## Android app (Capacitor)

The same static export is wrapped as a native Android app via [Capacitor](https://capacitorjs.com),
configured in [`capacitor.config.ts`](./capacitor.config.ts) with `appId: "com.happykids.academy"` —
matching the original Android app's package name.

**Requirements (local machine, not needed for the web app itself):**
- [Android Studio](https://developer.android.com/studio) (includes the Android SDK)
- A JDK compatible with the bundled Android Gradle Plugin (Android Studio manages this for you)

**Build & run:**

```bash
pnpm install
pnpm run cap:sync        # next build (static export) + copies it into android/app/src/main/assets
pnpm run cap:open:android  # opens the android/ project in Android Studio
```

From Android Studio, click **Run** to install on a connected device/emulator, or
**Build → Generate Signed Bundle / APK** to produce a release build for the Play Store.

Whenever web code changes, re-run `pnpm run cap:sync` before rebuilding in Android Studio — the
`android/app/src/main/assets/public` folder is generated output and shouldn't be edited directly.

**Logo, icon & splash screen:** everything is one 3D design, the smiling star in a graduation cap.

| File | Used for |
| --- | --- |
| `public/logo.png` | The full logo on a transparent background, for anywhere new |
| `public/images/logo-wide.webp` | The header |
| `public/images/banner-3d-*.webp` | Home's banner. The star is its own file so it can bounce |
| `assets/icon.png`, `assets/splash.png` | Sources for the native apps' icon and launch screen |

If the icon or splash changes, `npx capacitor-assets generate` writes every native size. It also puts a
16.7% inset on Android's adaptive icon (`mipmap-anydpi-v26/ic_launcher*.xml`): take it off again, or the
purple background shows a gap around the edge. Resize `assets/icon.png` by hand for `public/icons` and
`public/favicon.ico`.

Notes:
- The app has no server/API routes, so `output: "export"` in `next.config.ts` is safe — everything
  Capacitor needs is static HTML/JS/CSS.
- `navigator.vibrate` and the Web Speech API (used for pronunciation) already work inside Android's
  WebView; no native Capacitor plugins were needed for these.
- Google Analytics (`src/components/shared/google-analytics.tsx`) still loads from
  `googletagmanager.com`, so the packaged app needs network access for analytics to report (it
  degrades gracefully offline — the rest of the app works fully without a connection).

## iOS app (Capacitor)

The same static export is also wrapped as a native iOS app in [`ios/`](./ios), with the same
`appId` (`com.happykids.academy`) as its bundle identifier. Native dependencies are managed with
Swift Package Manager (no CocoaPods needed) — see `ios/App/CapApp-SPM/Package.swift`, which is
regenerated by `cap sync`.

**Requirements:** a Mac with [Xcode](https://developer.apple.com/xcode/) 16+ and an Apple
Developer account (for running on a device and App Store distribution).

**Build & run:**

```bash
npm install
npm run cap:sync          # next build + copies it into android/ and ios/App/App/public
npm run cap:open:ios      # opens ios/App/App.xcodeproj in Xcode
```

In Xcode, select the **App** target → **Signing & Capabilities**, choose your team, then **Run**
on a simulator/device, or **Product → Archive** to upload to App Store Connect. Bump the version
under **General → Identity** (kept in step with Android's `versionName`/`versionCode`).

As with Android, re-run `npm run cap:sync` after any web change; `ios/App/App/public` is generated
output and git-ignored.

**App icon & splash screen:** generated from the same `assets/icon.png` / `assets/splash.png`:

```bash
npx capacitor-assets generate --ios
```

**Universal Links** (iOS's equivalent of the Android App Link): `ios/App/App/App.entitlements`
claims `applinks:happykidsacademy.playfantacy.com`, verified against
[`public/.well-known/apple-app-site-association`](./public/.well-known/apple-app-site-association).
It uses Team ID `8A8JG3NNKM`. Make sure the
host serves it at `https://happykidsacademy.playfantacy.com/.well-known/apple-app-site-association`
with `Content-Type: application/json` (no redirects).

**App Store update prompt:** once the app exists in App Store Connect, set
`NEXT_PUBLIC_IOS_APP_STORE_ID` to its numeric Apple ID (from `https://apps.apple.com/app/id…`) at
build time. The app then shows a dismissible "new version available" bar linking to the App Store
when a newer version is published. Until it's set, the iOS update check is skipped.

iOS-specific notes:
- The WebView is inset by the safe area (`ios.contentInset: "always"` in `capacitor.config.ts`), so
  content never sits under the notch/Dynamic Island or home indicator.
- `navigator.vibrate` isn't supported by iOS WebKit, so haptic feedback silently no-ops on iOS.
- The Android hardware back-button handler is a no-op on iOS (there is no such button).
