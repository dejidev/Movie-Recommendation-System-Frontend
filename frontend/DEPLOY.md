# Deploying the frontend

The frontend is a static single-page app: `npm run build` produces `dist/`, which any static host can serve.

## 1. Environment variables (set on the host, at build time)

| Variable | Example | Notes |
|---|---|---|
| `VITE_API_URL` | `https://api.example.com` | The backend's public URL, no trailing slash. Also used for a `preconnect` hint in `index.html`. |
| `VITE_GOOGLE_CLIENT_ID` | `…apps.googleusercontent.com` | Must match the backend's `GOOGLE_CLIENT_ID`. |
| `VITE_AUTH_MODE` | `cookie` or `bearer` | See section 3. Defaults to `cookie`. |

These values are baked into the build. Changing one means rebuilding.

`.env.production` already holds the production values (API `https://backend-refresh.vercel.app`, `VITE_AUTH_MODE=bearer`), and `npm run build` picks them up automatically. Variables set on the host override the file.

## 2. SPA fallback (required)

Every path must serve `index.html`, or deep links break. That includes the email links `/verify-email/:token` and `/reset-password/:token`, which must stay at exactly those paths.

- **Netlify:** `public/_redirects` is already included.
- **Vercel:** `vercel.json` is already included.
- **Nginx:** `try_files $uri /index.html;`
- **Cloudflare Pages:** serves `index.html` for unknown paths by default.

## 3. Cookie or Bearer auth

The backend signs people in with an httpOnly `jwt` cookie set to `SameSite=Strict`, and browsers only send that cookie when the site and the API are on the **same site**.

- **Same site** (e.g. `example.com` + `api.example.com`): keep `VITE_AUTH_MODE=cookie`. This is the most secure option.
- **Different sites** (e.g. `myapp.vercel.app` + `myapi.onrender.com`): set `VITE_AUTH_MODE=bearer`. The token returned by login is then kept in `localStorage` and sent as `Authorization: Bearer …`.

## 4. Tell the backend where the site lives

On the backend, set:
- `CLIENT_URL` to the live site URL. Email links for verification and password reset are built from it.
- `CORS_ORIGINS` to include the live site URL.

## 5. Google sign-in

In Google Cloud Console, open the OAuth client and add the live site URL under **Authorized JavaScript origins**.

## 6. Before you launch

- Add TMDB's official logo as `public/brand/tmdb.svg` (download it from themoviedb.org/about/logos-attribution). Until then the footer and About page show a text badge.
- Optional: add a 1200×630 share image and an `og:image` tag in `index.html`.
- Open these on the live URL:
  - `/`, a movie page and `/trending`
  - an email verification link and a password reset link (deep links)
  - logging in and liking a comment (auth works across your domains)
