'use client'

import { useEffect } from 'react'
import { useRouter, type Route } from '@/store/router'
import { useAuth } from '@/store/auth'
import { CustomCursor } from '@/components/premium/CustomCursor'
import { Header } from '@/components/premium/Header'
import { Footer } from '@/components/premium/Footer'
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

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    if (!hydrated) return
    const user = useAuth.getState().user
    if ((route.name === 'write' || route.name === 'admin' || route.name === 'profile' || route.name === 'bookmarks' || route.name === 'dashboard') && !user) {
      useRouter.getState().navigate({ name: 'login' })
    }
  }, [route, hydrated])

  return (
    <div className="min-h-screen flex flex-col relative">
      <CustomCursor />
      {/* Ambient glow background */}
      <div className="ambient-glow" />
      {/* Floating gradient orbs for depth behind glass */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full opacity-20 blur-[100px] float" style={{ background: 'radial-gradient(circle, rgba(110,231,183,0.4), transparent 70%)' }} />
        <div className="absolute top-[40%] right-[10%] w-[350px] h-[350px] rounded-full opacity-15 blur-[100px] float" style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.4), transparent 70%)', animationDelay: '2s' }} />
        <div className="absolute bottom-[20%] left-[30%] w-[300px] h-[300px] rounded-full opacity-10 blur-[100px] float" style={{ background: 'radial-gradient(circle, rgba(96,165,250,0.4), transparent 70%)', animationDelay: '4s' }} />
      </div>
      {/* Noise texture overlay */}
      <div
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.015]"
        style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      <div className="relative z-10 flex flex-col flex-1">
        <Header />
        <main className="flex-1">
          <RouteView route={route} />
        </main>
        <Footer />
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
