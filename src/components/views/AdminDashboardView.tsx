'use client'

import { useEffect, useState } from 'react'
import { api, type Post, type SessionUser } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { useAuth, isAdmin } from '@/store/auth'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText } from '@/components/solari/FlapText'
import { DigitCounter } from '@/components/solari/DigitCounter'
import { toast } from 'sonner'
import { ArrowLeft, Trash2, Shield, Users, FileText, MessageSquare } from 'lucide-react'
import { dateBoard } from '@/lib/format'

type AdminUser = SessionUser & { _count: { posts: number; comments: number } }

export function AdminDashboardView() {
  const { navigate } = useRouter()
  const { user } = useAuth()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'posts' | 'users'>('posts')

  useEffect(() => {
    if (!isAdmin(user)) {
      setLoading(false)
      return
    }
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const [u, p] = await Promise.all([api.listUsers(), api.listPosts({ page: 1, limit: 50 })])
        if (!active) return
        setUsers(u.users)
        setPosts(p.posts)
      } catch {
        toast.error('Failed to load admin data')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [user])

  if (!isAdmin(user)) {
    return (
      <DisplayPanel className="p-12 text-center">
        <p className="text-[#d97757] tracking-[0.2em] text-sm">ACCESS RESTRICTED</p>
        <p className="text-amber-dim text-xs mt-2 tracking-widest">ADMINISTRATORS ONLY</p>
        <FlapButton className="mt-4" onClick={() => navigate({ name: 'home' })}>
          <ArrowLeft className="w-4 h-4" /> RETURN
        </FlapButton>
      </DisplayPanel>
    )
  }

  const handleDeletePost = async (id: string) => {
    if (!confirm('Delete this post permanently?')) return
    try {
      await api.deletePost(id)
      setPosts((prev) => prev.filter((p) => p.id !== id))
      toast.success('Post deleted')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete post')
    }
  }

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}" and all their posts/comments?`)) return
    try {
      await api.deleteUser(id)
      setUsers((prev) => prev.filter((u) => u.id !== id))
      toast.success('User removed')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete user')
    }
  }

  const totalComments = users.reduce((s, u) => s + u._count.comments, 0)

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate({ name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      <div className="flex items-center gap-3">
        <StatusDot label="CONTROL TOWER" />
        <div className="flex-1 groove-divider" />
      </div>

      <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide flex items-center gap-3">
        <Shield className="w-7 h-7" />
        <FlapText text="ADMIN DASHBOARD" stagger={25} />
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard icon={<FileText className="w-5 h-5" />} label="Posts" value={<DigitCounter value={posts.length} length={3} />} />
        <StatCard icon={<Users className="w-5 h-5" />} label="Users" value={<DigitCounter value={users.length} length={3} />} />
        <StatCard icon={<MessageSquare className="w-5 h-5" />} label="Comments" value={<DigitCounter value={totalComments} length={3} />} />
        <StatCard icon={<Shield className="w-5 h-5" />} label="Admins" value={<DigitCounter value={users.filter((u) => u.role === 'admin').length} length={2} />} />
      </div>

      <GrooveDivider />

      {/* Tabs */}
      <div className="flex gap-2">
        <FlapButton variant={tab === 'posts' ? 'accent' : 'default'} onClick={() => setTab('posts')}>
          <FileText className="w-3.5 h-3.5" /> POSTS ({posts.length})
        </FlapButton>
        <FlapButton variant={tab === 'users' ? 'accent' : 'default'} onClick={() => setTab('users')}>
          <Users className="w-3.5 h-3.5" /> USERS ({users.length})
        </FlapButton>
      </div>

      {loading ? (
        <DisplayPanel className="p-8">
          <div className="h-6 bg-[#1f1f1f] w-1/3 animate-pulse" />
        </DisplayPanel>
      ) : tab === 'posts' ? (
        <DisplayPanel className="overflow-hidden">
          <div className="solari-scroll max-h-[600px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#0a0a0a] border-b border-[#333]">
                <tr className="text-amber-dim tracking-widest">
                  <th className="text-left p-3 font-normal">TITLE</th>
                  <th className="text-left p-3 font-normal hidden sm:table-cell">AUTHOR</th>
                  <th className="text-left p-3 font-normal hidden md:table-cell">CATEGORY</th>
                  <th className="text-left p-3 font-normal hidden md:table-cell">DATE</th>
                  <th className="text-right p-3 font-normal">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {posts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-amber-dim tracking-widest">NO POSTS</td>
                  </tr>
                ) : (
                  posts.map((p) => (
                    <tr key={p.id} className="border-b border-[#232323] hover:bg-[#1a1a1a]">
                      <td className="p-3">
                        <button
                          onClick={() => navigate({ name: 'post', id: p.id })}
                          className="text-[#e8a840] hover:text-[#f5c265] text-left line-clamp-1"
                        >
                          {p.title}
                        </button>
                      </td>
                      <td className="p-3 hidden sm:table-cell">
                        <button
                          onClick={() => navigate({ name: 'author', id: p.author.id })}
                          className="text-[#c9a452] hover:text-[#f5c265]"
                        >
                          {p.author.name}
                        </button>
                      </td>
                      <td className="p-3 hidden md:table-cell">
                        <span className="category-tag">{p.category}</span>
                      </td>
                      <td className="p-3 hidden md:table-cell text-amber-dim tracking-wider">{dateBoard(p.createdAt)}</td>
                      <td className="p-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <FlapButton size="sm" variant="ghost" onClick={() => navigate({ name: 'post', id: p.id })}>
                            VIEW
                          </FlapButton>
                          <button
                            onClick={() => handleDeletePost(p.id)}
                            className="flap-button !px-2 !py-1.5 !text-[#d97757] !border-[#5a2a20] hover:!bg-[#2e1408]"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </DisplayPanel>
      ) : (
        <DisplayPanel className="overflow-hidden">
          <div className="solari-scroll max-h-[600px] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#0a0a0a] border-b border-[#333]">
                <tr className="text-amber-dim tracking-widest">
                  <th className="text-left p-3 font-normal">USER</th>
                  <th className="text-left p-3 font-normal hidden sm:table-cell">EMAIL</th>
                  <th className="text-left p-3 font-normal">ROLE</th>
                  <th className="text-center p-3 font-normal hidden md:table-cell">POSTS</th>
                  <th className="text-center p-3 font-normal hidden md:table-cell">COMMENTS</th>
                  <th className="text-right p-3 font-normal">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-amber-dim tracking-widest">NO USERS</td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="border-b border-[#232323] hover:bg-[#1a1a1a]">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {u.avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.avatarUrl} alt={u.name} className="w-6 h-6 solari-avatar object-cover" />
                          ) : (
                            <span className="w-6 h-6 digit-housing flex items-center justify-center text-[0.6rem] text-[#e8a840]">
                              {u.name.slice(0, 1).toUpperCase()}
                            </span>
                          )}
                          <span className="text-[#e8a840]">{u.name}</span>
                          {u.id === user?.id && <span className="text-amber-dim text-[0.55rem]">(YOU)</span>}
                        </div>
                      </td>
                      <td className="p-3 hidden sm:table-cell text-amber-dim">{u.email}</td>
                      <td className="p-3">
                        <span className="category-tag">{u.role.toUpperCase()}</span>
                      </td>
                      <td className="p-3 text-center text-[#c9a452] hidden md:table-cell">{u._count.posts}</td>
                      <td className="p-3 text-center text-[#c9a452] hidden md:table-cell">{u._count.comments}</td>
                      <td className="p-3 text-right">
                        <div className="inline-flex gap-1.5">
                          {u.role !== 'admin' && u.id !== user?.id ? (
                            <button
                              onClick={() => handleDeleteUser(u.id, u.name)}
                              className="flap-button !px-2 !py-1.5 !text-[#d97757] !border-[#5a2a20] hover:!bg-[#2e1408]"
                              aria-label="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-amber-dim text-[0.55rem] tracking-widest px-2">PROTECTED</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </DisplayPanel>
      )}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <DisplayPanel className="p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-amber-dim">
        {icon}
        <span className="text-[0.6rem] tracking-[0.2em] uppercase">{label}</span>
      </div>
      <div className="text-lg">{value}</div>
    </DisplayPanel>
  )
}
