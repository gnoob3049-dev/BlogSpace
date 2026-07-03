'use client'

import { useEffect } from 'react'
import { useRouter, type Route } from '@/store/router'
import { useAuth } from '@/store/auth'
import { Header } from '@/components/solari/Header'
import { Footer } from '@/components/solari/Footer'
import { BoardTicker } from '@/components/solari/BoardTicker'
import { BoardingTransition } from '@/components/solari/BoardingTransition'
import { ScrollToTop } from '@/components/solari/ScrollToTop'
import { CursorGlow } from '@/components/solari/CursorGlow'
import { useKeyboardShortcuts, KeyboardHelpOverlay } from '@/hooks/use-keyboard-shortcuts'
import { HomeView } from '@/components/views/HomeView'
import { PostDetailView } from '@/components/views/PostDetailView'
import { PostEditorView } from '@/components/views/PostEditorView'
import { AuthorProfileView } from '@/components/views/AuthorProfileView'
import { LoginView } from '@/components/views/LoginView'
import { RegisterView } from '@/components/views/RegisterView'
import { AdminDashboardView } from '@/components/views/AdminDashboardView'
import { ProfileView } from '@/components/views/ProfileView'
import { BookmarksView } from '@/components/views/BookmarksView'
import { AuthorDashboardView } from '@/components/views/AuthorDashboardView'
import { DiscoverView } from '@/components/views/DiscoverView'
import { SitemapView } from '@/components/views/SitemapView'
import { LeaderboardView } from '@/components/views/LeaderboardView'

export default function Home() {
  const { route } = useRouter()
  const { hydrate, hydrated } = useAuth()
  const { showHelp, setShowHelp } = useKeyboardShortcuts()

  // Hydrate session on first load
  useEffect(() => {
    hydrate()
  }, [hydrate])

  // Guard protected routes
  useEffect(() => {
    if (!hydrated) return
    const user = useAuth.getState().user
    if ((route.name === 'write' || route.name === 'admin' || route.name === 'profile' || route.name === 'bookmarks' || route.name === 'dashboard') && !user) {
      useRouter.getState().navigate({ name: 'login' })
    }
  }, [route, hydrated])

  return (
    <div className="min-h-screen flex flex-col">
      <BoardingTransition />
      <KeyboardHelpOverlay show={showHelp} onClose={() => setShowHelp(false)} />
      <CursorGlow />
      {/* Film grain noise overlay for analog texture */}
      <div className="noise-overlay" />
      {/* Ambient full-page glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(232,168,64,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 50% 100%, rgba(232,168,64,0.04) 0%, transparent 60%)',
        }}
      />
      <div className="relative z-10 flex flex-col flex-1">
        <Header />
        <BoardTicker />
        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
            <RouteView route={route} />
          </div>
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </div>
  )
}

function RouteView({ route }: { route: Route }) {
  switch (route.name) {
    case 'home':
      return <HomeView />
    case 'post':
      return <PostDetailView id={route.id} />
    case 'write':
      return <PostEditorView />
    case 'edit':
      return <PostEditorView postId={route.id} />
    case 'author':
      return <AuthorProfileView id={route.id} />
    case 'login':
      return <LoginView />
    case 'register':
      return <RegisterView />
    case 'admin':
      return <AdminDashboardView />
    case 'profile':
      return <ProfileView />
    case 'bookmarks':
      return <BookmarksView />
    case 'dashboard':
      return <AuthorDashboardView />
    case 'discover':
      return <DiscoverView />
    case 'sitemap':
      return <SitemapView />
    case 'leaderboard':
      return <LeaderboardView />
    default:
      return <HomeView />
  }
}
