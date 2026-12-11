# Movie Community Frontend: Scope & Build Plan

The frontend for the Movie Community Platform. It's a **modern, high-end, cinematic web experience** with rich animation and selective 3D, on top of a fully working community app.

The backend's scope and API guide is the source of truth for behaviour. This file covers four things:
1. the visual direction
2. the motion and 3D system
3. the page map
4. the build phases, each small enough to build, check and sign off on its own

**Status key:** ✅ done · 🔨 in progress · ⬜ not started

---

## 1. Tech stack

| Area | Choice | Why |
| ---- | ------ | --- |
| Core | React 19 · TypeScript · Vite | ✅ installed |
| Styling | Tailwind CSS v4 + CSS variables | ✅ installed |
| Routing / data | React Router · TanStack React Query · Axios | ✅ installed |
| UI motion | **Motion** (Framer Motion) | Component animation, layout animation, shared-element and page transitions, gestures |
| Scroll motion | **GSAP + ScrollTrigger** | Scroll-pinned, timeline-driven sequences (hero, section reveals) |
| Smooth scroll | **Lenis** | Smooth, inertia scrolling that GSAP stays in sync with |
| 3D | **React Three Fiber + drei** (Three.js) | 3D scenes written as React components |
| 3D effects | **@react-three/postprocessing** | Bloom, depth of field, film grain, vignette |
| Colour | **fast-average-color** (or similar) | Pull the dominant colour from a poster to tint each movie page |
| Accessible primitives | Radix UI (dialog, dropdown, tabs, tooltip) | Accessible behaviour without fighting our styling |

API: `VITE_API_URL` (local `http://localhost:5001`), cookie auth (`withCredentials`).
Dev URL: `http://localhost:5173`. The backend's `CLIENT_URL` must be set to this.

---

## 2. Visual direction

**Concept: "the lights go down."** The site should feel like a premium cinema: deep blacks, light that comes from the content (posters, backdrops, trailers), and motion that's smooth and deliberate rather than bouncy.

- **Colour**
  - Near-black base (`#07070a`-ish) with layered surfaces (`#0f0f14`, `#16161d`).
  - One warm "projector light" accent (amber/gold) for primary actions.
  - A cool secondary (electric violet or cyan) used sparingly.
  - Each movie page is tinted by its poster's own colour.
- **Typography**
  - A bold, characterful display font for titles (e.g. *Bricolage Grotesque*, *Unbounded* or *Clash Display*), set very large on hero sections.
  - A clean sans for body text (e.g. *Inter* or *Geist*).
  - Tabular numbers for stats and counts.
- **Surfaces:** frosted-glass panels (backdrop blur), thin 1px light borders, soft glows instead of hard shadows.
- **Texture:** a subtle film-grain overlay and vignette across the app, very low opacity.
- **Imagery:** posters and backdrops are the hero everywhere, edge-to-edge where possible, with gradient fades into the page.
- **Layout:** generous spacing, an editorial grid, oversized headlines, horizontal rails for collections.
- **Icons:** one line-icon set (e.g. Lucide) at a consistent stroke width.

The exact tokens (colours, fonts, radius, shadows, motion curves) are fixed in Phase 1. They live in one theme file, so the whole look can change in one place.

---

## 3. Motion & 3D system

### Motion principles
- **Purposeful:** every animation explains something (where an element came from, what changed, what's interactive). No decoration-only loops on content.
- **One motion language:** a small set of easing curves and durations shared app-wide (e.g. `fast` 150ms, `base` 300ms, `slow` 600ms, `cinematic` 1000ms+ for hero moments).
- **Animate only transform and opacity** (plus filter for blur reveals) to keep 60fps.

### Motion catalogue (built once, reused everywhere)
| Pattern | Where |
| ------- | ----- |
| Page transitions (fade + slight lift, or a curtain wipe) | Every route change |
| Shared-element transition: poster card → movie hero | Browse / Home / Lists → Movie page |
| Scroll reveals (stagger up + fade, text line splits) | Section headings, rails, grids |
| Parallax layers | Hero backdrops, movie page header |
| 3D hover tilt + light glare | Movie cards |
| Magnetic buttons and cursor-aware highlights | Primary CTAs (desktop only) |
| Layout animation (items reflow smoothly) | Grid when filters change, list item removal, comment threads |
| Number count-up | Stats, recommend percentages |
| Micro-interactions | 👍/👎 burst, watchlist add, like pop, spoiler blur-dissolve |
| Skeleton shimmer → content crossfade | All loading states |
| Marquee | Genre strip on Home |

### Where 3D is used (selective, not everywhere)
3D is reserved for **signature moments**. The rest of the app uses 2D motion to stay fast.

| Scene | Page | Idea |
| ----- | ---- | ---- |
| **Poster Galaxy / Ring** | Home hero | Trending posters float on a curved 3D ring or in depth. Drag or scroll to rotate; the focused poster comes forward with bloom; clicking it opens the movie |
| **Projector beam** | Auth pages | Volumetric light beam with drifting dust particles behind the forms |
| **Theatre mode** | Movie page trailer | Lights dim, the page recedes in depth, and the trailer screen glows onto its surroundings |
| **Lost reel** | 404 / 403 | An unspooling film reel or flickering projector static |
| *(stretch)* **3D poster shelf** | Watchlist | Posters on a perspective shelf you can slide through |

### Performance & accessibility rules (non-negotiable)
- 3D scenes are **lazy-loaded** in their own chunk, after the page's content has painted. Content never waits on 3D.
- Device pixel ratio is capped (~1.5), and rendering **pauses when a scene is off-screen** or the tab is hidden.
- **Fallbacks:** if WebGL is missing, or the device is low-power or small, show a designed static/2D version, never a blank area.
- **`prefers-reduced-motion`:** disables parallax, smooth scroll, auto-rotation and 3D motion. Fades only.
- Everything works with the keyboard. Animations never hide focus outlines or trap focus.
- **Budgets** (checked in the final phase, on a mid-range phone):
  - Home: Lighthouse performance ≥ 85 on mobile, LCP < 2.5s, CLS < 0.1.
  - Initial JS without 3D: < 250 KB gzipped.

---

## 4. Page map

🔒 logged in · ✉️ verified email for actions · 🛡️ admin · 🆕 page added beyond the backend guide's list (uses existing endpoints)

| # | Page | Route | Access | Endpoints |
| - | ---- | ----- | ------ | --------- |
| 1 | Home | `/` | public | `/trending/here`, `/trending/worldwide`, `/movies/most-recommended`, `/movies/popular` |
| 2 | Browse / search | `/movies?search=&genre=&year=&sort=&page=` | public | `/movies`, `/movies/genres` |
| 3 | Movie | `/movies/:id` | public (actions ✉️) | `/movies/:id`, `/cast`, `/where-to-watch`, `PUT /me`, comments |
| 4 | Trending 🆕 | `/trending?tab=here\|worldwide&window=` | public | `/trending/here`, `/trending/worldwide` |
| 5 | Most recommended 🆕 | `/top` | public | `/movies/most-recommended` |
| 6 | Shared comment 🆕 | `/comments/:id` | public | `/comments/:id` → redirects to movie page and highlights it |
| 7 | Watchlist | `/me/watchlist` | 🔒 | `/me/watchlist` |
| 8 | Watched | `/me/watched` | 🔒 | `/me/watched` |
| 9 | My account | `/account` | 🔒 | `/auth/me`, `/auth/change-password`, `/auth/resend-verification` |
| 10 | Log in | `/login` | public | `/auth/login` |
| 11 | Register | `/register` | public | `/auth/register` |
| 12 | Verify email | `/verify-email/:token` | public | `/auth/verify-email/:token` (**exact path required**) |
| 13 | Forgot password | `/forgot-password` | public | `/auth/forgot-password` |
| 14 | Reset password | `/reset-password/:token` | public | `/auth/reset-password/:token` (**exact path required**) |
| 15 | Admin: users | `/admin/users` | 🛡️ | `/users` endpoints |
| 16 | About & credits 🆕 | `/about` | public | – (TMDB + JustWatch credits, platform rules) |
| 17 | Not found / Not allowed | `*`, guard pages | – | – |

### Page-by-page design notes

**1. Home: "the opening scene"**
- **3D Poster Ring hero** built from Trending worldwide, with a big headline and a CTA. The focused movie's title and backdrop crossfade as the ring turns.
- **Rails:**
  - **Trending here:** activity badges such as "4 👍 · 2 comments". Hidden when empty.
  - **Trending worldwide:** Today / This week toggle.
  - **Most recommended:** "95% recommend · 100 votes".
  - **Popular.**
- **Genre marquee** strip linking to Browse.
- Sections reveal on scroll. Each rail loads and fails on its own.

**2. Browse / search**
- Sticky glass filter bar: search, genre, year, sort.
- The grid animates as results change (layout animation plus stagger).
- Cards have 3D tilt and glare on hover, and hand off to the movie page with a shared-element transition.
- Filters live in the URL. Pagination animates between pages.

**3. Movie page: "the feature presentation"**
- **Hero:** full-bleed backdrop with parallax, and a page tinted by the poster's colour. The poster flies in from the card that was clicked. The large display title reveals line by line.
- **Meta:** year, runtime, genre chips, TMDB rating ring.
- **Actions bar:** Watchlist, Watched, 👍/👎, each with a micro-animation.
- **Community stats:** counts animate up.
- **Trailer:** opens in **Theatre mode** (3D dim and glow). Hidden if there's no trailer.
- **Cast:** horizontal draggable rail with photo fallbacks.
- **Where to watch:**
  - Provider cards grouped Stream / Free / Rent / Buy.
  - Country picker, remembered per browser.
  - A "Not listed in Nigeria — available in N countries" state.
  - "Data from JustWatch" credit.
- **Discussion:** see Phase 7.

**4. Trending** 🆕
- Tabs: **Here** (our community) / **Worldwide** (Today / This week).
- Ranked list with oversized rank numbers. Each "Here" entry has a score breakdown bar (👍, watched, comments…) with a "How is this scored?" tooltip.

**5. Most recommended** 🆕
- Leaderboard: animated percent bars, vote counts, top 3 highlighted as a podium.

**6. Shared comment** 🆕
- Loads the comment, goes to its movie page, scrolls to the comment and pulses a highlight around it.

**7–8. Watchlist / Watched**
- A personal "collection" feel: tabs between the two lists, poster grid (stretch: 3D shelf).
- Cards leave with an exit animation when removed.
- Quick actions on hover. Empty states are illustrated and link to Browse.

**9. My account**
- Profile card (avatar from initials, name, email, role, verified badge, member since).
- Change-password form. Resend verification. Log out.

**10–14. Auth pages**
- One shared split-screen **AuthLayout**: the form sits on a glass panel, with the **3D projector beam** (or a slow-drifting poster wall on mobile) on the other side.
- Inline field validation and clear error states.
- Verify email shows a celebratory reveal on success, and a clear "link expired" path with a resend button.

**15. Admin: users**
- Clean data table: role filter, pagination, change role, delete with a strong confirmation, own row disabled.
- Calm motion here, focused on clarity.

**16. About & credits** 🆕
- What the platform is and the community rules ("we never host movies").
- TMDB logo and the required sentence, plus JustWatch attribution. The footer links here.

**17. Not found / Not allowed**
- 3D "Lost reel" scene, with a short line and a way home.

### Global UI (on every page)
- **Header:**
  - Transparent over heroes, becoming glass on scroll.
  - Logo, Browse, Trending, Top, a search trigger, My lists, and an account menu. Admin appears only for `ADMIN`.
- **Search overlay (⌘K / `/`):** a full-screen glass overlay with live results as you type (debounced `/movies?search=`) and keyboard navigation.
- **Mobile:** an animated full-screen menu, plus a bottom-sheet style for filters.
- **Verify-email banner:** shown when `isEmailVerified === false`, with Resend.
- **Footer:** links, the TMDB credit line, a link to About.
- **Toasts:** for action results and errors.

---

## 5. Engineering conventions

### Folder structure
```
src/
  lib/          api client, query client, helpers (images, dates, errors, colour)
  types/        API types (api.ts)
  api/          one file per backend area: auth, movies, me, trending, comments, users
  hooks/        React Query hooks + UI hooks (useReducedMotion, useInView, ...)
  theme/        design tokens, motion presets (durations, easings, variants)
  components/
    ui/         buttons, inputs, dialogs, tabs, skeletons, toasts
    motion/     PageTransition, Reveal, Parallax, TiltCard, CountUp, Magnetic
    three/      3D scenes (lazy) + their 2D fallbacks
    layout/     Header, Footer, SearchOverlay, VerifyBanner, AuthLayout
    movie/      MovieCard, MovieRail, MovieGrid, WhereToWatch, CastRail, MyActions
    comments/   CommentList, CommentItem, Composer, Replies
  pages/        one file per route
  routes.tsx    route table + guards
```

### Data fetching
- Every request goes through `src/api/*`. Pages never call Axios directly.
- Reads use React Query hooks with predictable keys (`['movie', id]`, `['comments', movieId, sort, page]`).
- After a mutation, update the cache from the server's response (e.g. `{ me, stats }`). The server applies rules the client shouldn't duplicate.

### Errors
| Status | Behaviour |
| ------ | --------- |
| 400 | Show `message`. Map `errors[]` onto form fields |
| 401 | Clear the user and go to `/login?next=<path>` |
| 403 | Show `message`. If it's about verification, highlight the verify banner |
| 404 | Not Found page (or inline "not found" for sub-resources) |
| 409 | Show `message` |
| 429 | Show `message` + "please wait a moment" |
| 502 | "Movie data is temporarily unavailable. Try again shortly." |
| 500 / network | Generic error with Retry |

### Forms
Use the backend's rules:
- email: valid format
- password: 8–72 characters
- name: 1–100 characters, optional
- comment: 1–2000 characters, trimmed

Server field errors replace client ones. Submit is disabled while sending.

### Images
- Poster `w500` · backdrop `w1280` (with a `w300` blur-up placeholder first) · logos `w92` · cast `w185`, all from `https://image.tmdb.org/t/p/`.
- Every image has a designed fallback.
- Trailer: `https://www.youtube.com/embed/{key}`, loaded only when opened.

---

## 6. Build phases

### Phase 0: Project setup ✅
- [x] Vite + React + TS scaffold, Tailwind, Router, React Query, Axios
- [x] API client with cookie auth + Bearer switch (`src/lib/api.ts`)
- [x] API types from the OpenAPI spec (`src/types/api.ts`)
- [x] `.env` / `.env.example`

### Phase 1: Design system & motion foundation 🔨 (built; awaiting your visual review)
*The look and feel, before any real page.*
- [x] Fonts (Bricolage Grotesque + Inter, self-hosted); colour, type scale, glow/panel shadow tokens in `src/index.css`
- [x] Motion presets in `src/theme/motion.ts`; reduced motion via Motion's `useReducedMotion` + `MotionConfig reducedMotion="user"`
- [x] Motion, GSAP + ScrollTrigger, Lenis, Radix, Lucide, Sonner installed; Lenis driven by GSAP's ticker
- [x] Global grain + vignette overlay, custom scrollbars, selection colour, focus rings
- [x] UI kit (`src/components/ui`): Button (incl. magnetic, loading, asChild), Input, PasswordInput, Textarea (counter), Select, Checkbox, Tabs (sliding indicator), Dialog, ConfirmDialog, Tooltip, Toaster, Skeleton, Badge, Pagination, EmptyState, ErrorState, Spinner
- [x] Motion kit (`src/components/motion`): `PageTransition`, `Reveal`/`RevealGroup`, `TextReveal`, `Parallax`, `TiltCard`, `CountUp`, `Marquee`, `Magnetic`, `SmoothScroll`
- [x] Hidden `/_styleguide` route showing every token and component for review

**Done when:** the style guide page looks high-end on desktop and phone, and every component respects reduced motion.

### Phase 2: App shell & 3D groundwork ✅ (built; needs a browser check with the backend running)
- [x] Auth state (`src/auth/`: `AuthProvider`, `useAuth`) via `GET /auth/me`; session-expired 401 handling (toast + `/login?next=`); guards `RequireAuth`, `RequireAdmin`
- [x] Google sign-in plumbing: `loginWithGoogle` → `POST /auth/google`, `GoogleButton` (Google Identity Services, loaded on demand), `VITE_GOOGLE_CLIENT_ID`
- [x] Error helpers (`src/lib/errors.ts`): `getErrorMessage`, `getFieldErrors`, `isEmailNotVerifiedError`; verify-related 403s automatically re-show the verify banner
- [x] Header (transparent → glass, hides on scroll down, active-link underline), account dropdown, full-screen mobile menu, shared footer with credits, floating verify-email banner with Resend
- [x] Route table for every page in the page map (placeholders until built), page transitions, scroll-to-top
- [x] **Quick search** overlay (⌘K / Ctrl+K / `/`) with live results and keyboard navigation
- [x] 3D groundwork: `SceneFrame` (lazy, pauses off-screen, device tier, WebGL / reduced-motion fallback)
- [x] **Lost reel** 404 / 403 pages (`FilmReelScene`)

**Done when:** navigation feels smooth, logged-in/out states work, and the 404 scene loads lazily and falls back correctly.

### Phase 3: Accounts 🔨 (built; awaiting an end-to-end run in the browser with real emails)
- [x] AuthLayout (`src/components/auth/AuthLayout.tsx`): split screen with the **projector scene** (`ProjectorScene`: lens glow, flickering beam, dust, posters lighting up as they drift through the beam) and per-page taglines; drifting poster wall on phones and without WebGL
- [x] Register (strength meter, "check your inbox" screen) · Log in (`?next=`, `?email=`) · Verify email (one-time call, drawn-check success) · Forgot · Reset (logs in) · My account · Log out
- [x] Error paths: field errors from 400s, wrong password, email taken (409), expired links, 429, server unreachable
- [x] **Continue with Google** on Log in and Register; new Google accounts land verified
- [x] Login 401 hint: "Signed up with Google? Use the Google button"
- [x] Account page: sign-in methods (password / Google), "Add a password" via Forgot password when `hasPassword` is false, change password (logs out other devices)

**Done when:** every flow works end to end against the local backend, including the email links.

### Phase 4: Browse & search ✅ (built; needs a visual check in the browser)
- [x] `MovieCard` (tilt + glare, blur-up poster, rating ring, hover overview), `MovieGrid` (staggered entrance per result set), skeletons; `MovieRail` moves to Phase 6 where it's first used
- [x] Sticky glass filter bar (follows the header as it hides/shows): debounced search, genre, year, sort (disabled while searching); removable filter chips; phone bottom sheet (drag to close)
- [x] All state in the URL (`useBrowseParams`); case-insensitive genre links; pagination capped at 500 with smooth scroll to results; next page prefetched
- [x] Previous results stay (dimmed) while the next load, with a progress shimmer; ambient backdrop from the first result
- [x] Skeleton, empty, 400 (invalid filter) and 502/network states
- [x] Cards record their on-screen position for the Phase 5 poster fly-in (`lib/posterOrigin.ts`)
- [x] **Search overlay** (⌘K) with live results (Phase 2)

**Done when:** every filter combination works, the URL reflects the state, and the grid animates smoothly as results change.

### Phase 5: Movie page 🔨 built; awaiting your browser review
Route `/movies/:id` → `src/pages/MoviePage.tsx`, components in `src/components/movie/detail/`.
- [x] Full-bleed hero (`MovieHero`): blur-up backdrop with Ken Burns drift + scroll parallax, colour glow tinted from the poster (`usePosterTint`), genre chips → Browse, word-by-word title reveal, self-drawing TMDB score dial, runtime/year, community recommend %, expandable overview
- [x] **Shared-element transition** (`FlyingPoster`): the clicked card's poster flies into the hero slot; otherwise the poster swings in. Poster has tilt, glow and a floor reflection
- [x] Actions (`MyActions`): Watchlist / Watched / 👍 / 👎 with bookmark drop, self-drawing check, thumb spin and gold spark burst; sends only what changed and adopts the server's `{ me, stats }`; guests get a join dialog (`?next=` back here), unverified users the verify nudge
- [x] **Theatre mode** (`TheatreMode`): lights fade to black, projector beam opens, the screen swings up into place over a row of seat silhouettes with ambilight glow, then the trailer autoplays. Esc / X / click outside closes; page scroll paused
- [x] Trailer still with breathing play rings (`TrailerSection`)
- [x] Community pulse: gold recommend ring with ticks + count-up, verdict label, 👍/👎 split bar, stat tiles; "No verdict yet" state
- [x] Cast rail (`CastRail` + shared `components/movie/Rail.tsx`: drag/trackpad/arrows, edge fades); greyscale → colour portraits, initials fallback
- [x] Where to watch: country picker (remembered), Stream/Free/Rent/Buy logo tiles linking to the official page, "not listed in X — offered in N countries" with quick picks, JustWatch credit
- [x] Discussion (Phase 7), More like this rail (same first genre)
- [x] Floating action dock once the hero scrolls away; 404 → "lost reel" scene, other errors → retry

**Done when:** it works for movies with and without trailers, cast and providers, and actions update counts correctly for every kind of user. _Still to check in a browser: logged-in actions (I haven't created accounts in your DB)._

### Phase 6: Home 🔨 built; awaiting your browser review
- [x] **Landing page at `/`** (`src/pages/LandingPage.tsx`, `src/components/landing/`):
  - [x] intro curtain (once per session)
  - [x] pinned **3D Poster Ring hero** (`src/components/three/PosterRingScene.tsx`, lazy) with drag-to-spin, hover glow, click-through, scroll-driven camera, bloom; 2D poster fan for no-WebGL / reduced motion
  - [x] scroll-scrubbed manifesto, pinned horizontal feature tour, trending rail, "how trending works" explainer
  - [x] genre marquees, final CTA, footer with TMDB/JustWatch credits
  - [x] live posters from `/trending/worldwide`, generated sample art when the API is down
- [x] Remaining sections (`src/components/home/`, shared `HomeSection` frame; each loads and fails on its own with a quiet retry):
  - [x] **Trending worldwide** rail with a sliding Today / This week toggle, giant outlined ranks that light up on hover, real cards that fly into the movie page
  - [x] **Trending here**: the community's #1 as a full-width spotlight (backdrop, signal chips, heat score), then a rail with "#2 · 4 👍 · 2 watched" badges, live "Last 7 days" chip; hidden on a quiet week
  - [x] **Most recommended** leaderboard (gold top three, animated recommend bars, "92% · 104 votes"); on a fresh site a blurred ghost board with "No verdicts yet" and a call to rate
  - [x] **Popular** rail
  - [x] Rails run full-bleed (`Rail` `bleed`); landing page re-measures its pinned sections whenever rails change the page height
- [~] Official TMDB logo: the footer now loads `public/brand/tmdb.svg` (`TmdbLogo`). **You need to add the file**: TMDB blocks automated downloads, so get it from themoviedb.org/about/logos-attribution. Until then the text badge shows

**Done when:** Home looks complete on both a fresh database and an active one, and meets the performance budget.

### Phase 7: Discussion 🔨 built; awaiting your browser review
On the movie page (`src/components/movie/discussion/`, data in `hooks/useComments.ts`, API in `api/comments.ts`).
- [x] List with sliding Newest / Top toggle, counted total, "Load more comments (N more)", skeletons, empty state, error + retry
- [x] Composer: one line until focused, then opens into a toolbar: spoiler switch, filling character ring (shows what's left under 200), Post; Ctrl/⌘+Enter sends, Esc cancels; glows gold while focused
- [x] Guests see a join invitation; unverified members a "verify to comment" card whose button really resends the email (`useActionGate` shared with movie actions)
- [x] Replies: "View N replies" opens a thread on a gold line; replying to a reply prefills @name and lands in the same thread; new replies appear in place and bump the count
- [x] Edit (own only) inline with "(edited)"; delete (own or admin) with confirm explaining the "[deleted]" rule; "Anonymous" for removed accounts
- [x] Likes: heart pop with sparks, rolling count, instant and corrected by the server
- [x] Spoilers sit under a blur that dissolves when you tap "Spoiler · tap to reveal"; long comments fold
- [x] 429 → friendly "take a breather" toast, text kept; validation errors shown under the box
- [x] Copy link → `/comments/:id` (`SharedCommentPage`) → opens the film with the thread pinned as "Shared with you", replies expanded, scrolled to and glowing; deleted → "This comment is gone"

**Done when:** a full thread can be created, replied to, edited, liked and deleted, and matches the backend after a refresh. _Needs a logged-in browser run; I haven't created accounts in your DB._

### Phase 8: Trending, Most recommended & My lists 🔨 built; awaiting your browser review
- [x] `/trending?tab=here|worldwide&window=day|week&days=7|30` (`pages/TrendingPage.tsx`, `components/trending/`): sliding tab + period toggles kept in the URL, blur-crossfade between charts
  - [x] Community chart: oversized ranks (gold top 3), poster lift, heat score count-up, bar sized against #1 and split into coloured segments showing where the points came from, legend + "How is this scored?" tooltip with the server's weights; "A quiet week" state with "Look at the last 30 days"
  - [x] Worldwide: ranked poster grid (#n · ★), Show more (5 pages)
- [x] `/top?min=3|10|25` (`pages/TopPage.tsx`): podium (2-1-3) rising in sequence on gold/silver/bronze steps, spotlight + crown on the winner, metallic glows, percent count-up; rest of the board below with animated bars (`components/movie/Leaderboard.tsx`, shared with Home); "No verdicts yet" when empty
- [x] `/me/watchlist` & `/me/watched` (`pages/MyListsPage.tsx`, `components/lists/ListCard.tsx`): one page with sliding tabs and live counts (tabs switch without replaying the page transition)
  - [x] Hover quick actions (always visible on touch): watchlist → Mark watched / Remove; watched → 👍 / 👎 / Remove. Cards blur-shrink out and the grid reflows; "Undo" in the toast
  - [x] Watched cards show your verdict; illustrated empty states (fanned ghost posters) linking to Browse and Trending
  - [ ] Stretch: 3D shelf (skipped for now)
- [x] Sync: any status change (movie page or list) updates the film, both lists, Trending here and Most recommended

**Done when:** the lists stay in sync with actions taken on movie pages. _Needs a logged-in browser run._

### Phase 9: Admin & About 🔨 built; awaiting your browser review
- [x] `/admin/users?role=&page=` (`pages/admin/AdminUsersPage.tsx`): Everyone / Members / Admins filter, member and admin counts, table on wide screens and cards on phones (avatar, name, email, role badge, verified status, sign-in methods with password/Google, join date), pagination in the URL
  - [x] Make admin / Make member with a confirm that spells out what changes
  - [x] Delete with a strong confirm: type the member's email (`components/admin/DeleteUserDialog.tsx`); refreshes comments, charts and movie stats afterwards
  - [x] Your own row is marked "You" with no controls (the API refuses anyway)
  - [x] Route is guarded by `RequireAdmin` (403 scene for members); admin links only appear for admins
- [x] `/about` (`pages/AboutPage.tsx`): three pillars, six house rules ("we never host films", no piracy links, mark spoilers…), how Trending here and Most recommended are calculated, TMDB credit (logo + required sentence) and JustWatch attribution, closing call to action
- [x] Removed the "Coming soon" placeholder: every route now has its real page

**Done when:** an admin can manage users, and no admin controls are visible to regular users. _Needs a browser run with an admin account._

### Phase 10: Polish, performance & launch 🔨 code done; launch steps are yours (see `DEPLOY.md`)
- [x] **Bundle: 303 → 224 KB gzipped** initial JS (budget 250):
  - [x] landing page lazy-loaded, and fetched in parallel with the app shell when you arrive on `/` (`pages/loadLanding.ts`)
  - [x] GSAP only loads with the landing page: Lenis runs its own frame loop; the landing page connects ScrollTrigger to it
  - [x] axios replaced with a small `fetch` client (`lib/api.ts`, `HttpError` in `lib/errors.ts`), same behaviour, checked against the live backend
  - [x] 3D stays in its own on-demand chunk (~280 KB gz, only with 3D scenes)
- [x] Images: poster `srcset` (w185–w780) with per-use `sizes`; backdrop srcset; poster fly-in reuses the exact image the card loaded; preconnect to TMDB images and the API
- [x] Accessibility: "Skip to content" link, `main` landmarks focusable, `subtle` text lifted to 5.2:1 contrast, reduced motion respected (Motion, Lenis, 3D)
- [x] Responsive: page can no longer scroll sideways (`overflow-x: clip` on body); rails scroll natively on touch; quick actions always visible on touch screens
- [x] Meta: real title, description, Open Graph/Twitter tags, new favicon from the logo mark (Vite template assets removed)
- [x] Deploy prep: SPA fallback for Netlify (`public/_redirects`) and Vercel (`vercel.json`); `VITE_AUTH_MODE=cookie|bearer` instead of a code change; `DEPLOY.md`
- [ ] Your part: pick a host and deploy, set backend `CLIENT_URL` / `CORS_ORIGINS`, add Google origin, add `public/brand/tmdb.svg`, optional share image
- [ ] Not done: Lighthouse run and 3D frame rate on a real mid-range phone (needs a device/browser); optional Vitest tests

---

## 7. Open questions
- **Look:** is the "lights go down" direction (deep black + warm gold accent) right, or do you have a brand name, logo, colours or reference sites in mind?
- **Production domains** for frontend and API (decides cookie vs Bearer).
- **Where to watch:** detect the user's country automatically, or keep NG as the default?
- **3D scope:** are the four signature scenes enough, or do you want 3D on more pages?

## 8. Backend doc issues to report
- The guide's Discussion section ends with a broken, duplicated table.
- The OpenAPI `Movie` schema lacks `me`, though `/me/watchlist` and `/me/watched` return it.
- The status key mentions 🚧, but every feature is ✅.
