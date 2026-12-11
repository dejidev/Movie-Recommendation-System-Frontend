// One loader for the landing page, so main.tsx can start fetching it before React renders.
export const loadLanding = () => import('./LandingPage')
