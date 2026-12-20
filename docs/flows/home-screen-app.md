# Home screen app

The app isn't in an app store; it's a web app added to the home screen,
where it opens full screen with its own icon.

## Adding it to a phone

- **iPhone (Safari):** open the prod URL
  (`https://main.<appId>.amplifyapp.com`), tap **Share** > **Add to Home
  Screen** > **Add**.
- **Android (Chrome):** open the URL, tap **⋮** > **Add to home screen**
  (or **Install app**).

Sign in once inside the home screen app; iPhone keeps its storage separate
from Safari, so a Safari sign-in doesn't carry over.

## What makes it work

| Piece | Where |
| --- | --- |
| Name, colors, full screen (`display: standalone`), icons | `public/manifest.webmanifest` |
| iPhone icon (180 px, square; iOS rounds it) and full-screen meta tags | `index.html`, `public/apple-touch-icon.png` |
| Room for the notch and home bar | `viewport-fit=cover` in `index.html`; `env(safe-area-inset-*)` padding in `AppShell.css`, `Modal.css`, `Toast.css` |
| Light mode only | `color-scheme: light` in `src/styles/base.css`, one `theme-color` tag |
| Fresh data on reopen | `src/hooks/useBackendData.js` reloads when the app comes back to the foreground |

- There's no service worker, so the app needs a connection; nothing stale
  is ever cached. Amplify serves new builds right away; reopening the app
  picks them up.
- The completion buzz uses `navigator.vibrate` on Android and a hidden
  switch toggle on iPhone (iOS 18+); see `src/rewards/haptics.js`.
- The icon is a white circular arrow on green (habits as a cycle), the
  same mark as `src/components/layout/AppLogo.jsx` and `public/favicon.svg`.
  Changing it: replace the PNGs in `public/` (192, 512, maskable 512 with
  the mark inside the middle 80%, and the 180 px apple-touch-icon).
  Phones cache icons; remove and re-add the home screen app to see it.
