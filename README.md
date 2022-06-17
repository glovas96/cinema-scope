## CinemaScope

CinemaScope is a Next.js app using the Pages Router, Chakra UI, and Firebase. It searches movies through the OMDb API, lets users save favorites in Firestore, and uses `getServerSideProps` for initial movie data on the home and movie pages.

## Stack

- Next.js 10 + React 17 (Pages Router, `getServerSideProps`)
- Chakra UI 1.x + Emotion 11
- Firebase JS SDK 8 (compat namespace API)
- OMDb API for movie data
- ESLint 7 + Prettier 2

## Structure

- `pages/` — routes (`index`, `movie/[id]`, `favorites`, `auth/*`) with SSR where needed.
- `src/views/` — page layouts and client interaction (`HomeActions`, `MovieActions`, etc.).
- `src/features/` — `AuthContext`, `FavoritesContext`, and Firebase services.
- `src/components/ui/` — shared UI (`Providers`, `Header`).
- `src/services/omdb.js` — OMDb calls for SSR (`node-fetch` on the server).

## Scripts

- `npm run dev` — development server with HMR.
- `npm run build` — production build.
- `npm run start` — serve the production build.
- `npm run lint` / `npm run lint:fix` — ESLint.
- `npm run format` / `npm run format:check` — Prettier.