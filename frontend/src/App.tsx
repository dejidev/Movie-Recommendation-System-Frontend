import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { RequireAdmin, RequireAuth } from './auth/guards'
import { SmoothScroll } from './components/motion'
import { AuthLayout } from './components/auth/AuthLayout'
import { AppLayout } from './components/layout/AppLayout'
import { FilmOverlay } from './components/layout/FilmOverlay'
import { RootLayout } from './components/layout/RootLayout'
import { Toaster, TooltipProvider } from './components/ui'
import { FullPageLoader } from './components/layout/FullPageLoader'
import { loadLanding } from './pages/loadLanding'

// Every page loads on demand. The landing page starts loading in main.tsx when you arrive on /.
const LandingPage = lazy(loadLanding)
const StyleGuidePage = lazy(() => import('./pages/StyleGuidePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const BrowsePage = lazy(() => import('./pages/BrowsePage'))
const MoviePage = lazy(() => import('./pages/MoviePage'))
const SharedCommentPage = lazy(() => import('./pages/SharedCommentPage'))
const TrendingPage = lazy(() => import('./pages/TrendingPage'))
const TopPage = lazy(() => import('./pages/TopPage'))
const MyListsPage = lazy(() => import('./pages/MyListsPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'))


export default function App() {
  return (
    // reducedMotion="user": Motion drops transforms (keeps fades) when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={300}>
        <BrowserRouter>
          <SmoothScroll />
          <Routes>
            <Route element={<RootLayout />}>
              <Route
                index
                element={
                  <Suspense fallback={<FullPageLoader />}>
                    <LandingPage />
                  </Suspense>
                }
              />

              {/* Accounts. Email links point at the two token routes: keep these paths. */}
              <Route element={<AuthLayout />}>
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />
                <Route path="verify-email/:token" element={<VerifyEmailPage />} />
                <Route path="reset-password/:token" element={<ResetPasswordPage />} />
              </Route>

              <Route element={<AppLayout />}>
                {/* Public */}
                <Route path="movies" element={<BrowsePage />} />
                <Route path="movies/:id" element={<MoviePage />} />
                <Route path="trending" element={<TrendingPage />} />
                <Route path="top" element={<TopPage />} />
                <Route path="comments/:id" element={<SharedCommentPage />} />
                <Route path="about" element={<AboutPage />} />

                {/* Logged in */}
                <Route element={<RequireAuth />}>
                  <Route path="account" element={<AccountPage />} />
                  <Route path="me" element={<Navigate to="/me/watchlist" replace />} />
                  <Route path="me/watchlist" element={<MyListsPage />} />
                  <Route path="me/watched" element={<MyListsPage />} />
                </Route>

                {/* Admins */}
                <Route element={<RequireAdmin />}>
                  <Route path="admin" element={<Navigate to="/admin/users" replace />} />
                  <Route path="admin/users" element={<AdminUsersPage />} />
                </Route>

                <Route path="_styleguide" element={<StyleGuidePage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
          <FilmOverlay />
          <Toaster />
        </BrowserRouter>
      </TooltipProvider>
    </MotionConfig>
  )
}
