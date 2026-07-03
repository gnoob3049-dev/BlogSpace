'use client'

export type Role = 'reader' | 'author' | 'admin'

export type SessionUser = {
  id: string
  name: string
  email: string
  role: Role
  bio: string | null
  avatarUrl: string | null
  createdAt?: string
}

export type PostAuthor = {
  id: string
  name: string
  avatarUrl: string | null
  bio?: string | null
  followerCount?: number
  following?: boolean
}

export type Post = {
  id: string
  title: string
  content: string
  category: string
  tags?: string | null
  series?: string | null
  seriesOrder?: number | null
  coverImage: string | null
  authorId: string
  createdAt: string
  updatedAt: string
  author: PostAuthor
  _count?: { comments: number; likes?: number; bookmarks?: number }
  likeCount?: number
  liked?: boolean
  bookmarked?: boolean
}

export type PostWithComments = Post & {
  comments: Comment[]
}

export type Comment = {
  id: string
  postId: string
  authorId: string
  text: string
  parentId: string | null
  createdAt: string
  updatedAt: string
  author: PostAuthor
  replies?: Comment[]
  reactions?: { emoji: string; userId: string }[]
}

async function req<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? `Request failed (${res.status})`)
  }
  return data as T
}

export const api = {
  // AUTH
  register: (body: { name: string; email: string; password: string; role: 'reader' | 'author' }) =>
    req<{ user: SessionUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    req<{ user: SessionUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => req<{ ok: true }>('/api/auth/logout', { method: 'POST' }),
  me: () => req<{ user: SessionUser | null }>('/api/auth/me'),

  // POSTS
  listPosts: (params: { page?: number; limit?: number; search?: string; category?: string; tag?: string; sort?: 'newest' | 'liked' | 'commented' } = {}) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.limit) q.set('limit', String(params.limit))
    if (params.search) q.set('search', params.search)
    if (params.category) q.set('category', params.category)
    if (params.tag) q.set('tag', params.tag)
    if (params.sort) q.set('sort', params.sort)
    return req<{ posts: Post[]; total: number; page: number; limit: number; hasMore: boolean }>(
      `/api/posts?${q.toString()}`,
    )
  },
  getPost: (id: string) =>
    req<{ post: PostWithComments }>(`/api/posts/${id}`),
  createPost: (body: { title: string; content: string; category: string; tags?: string; coverImage?: string }) =>
    req<{ post: Post }>('/api/posts', { method: 'POST', body: JSON.stringify(body) }),
  updatePost: (id: string, body: Partial<{ title: string; content: string; category: string; tags: string; coverImage: string }>) =>
    req<{ post: Post }>(`/api/posts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deletePost: (id: string) =>
    req<{ ok: true }>(`/api/posts/${id}`, { method: 'DELETE' }),
  postsByAuthor: (userId: string) =>
    req<{ author: SessionUser; posts: Post[] }>(`/api/posts/author/${userId}`),
  featuredPosts: () =>
    req<{ posts: Post[] }>(`/api/posts/featured`),
  trendingPosts: () =>
    req<{ posts: Array<Post & { score: number }> }>(`/api/posts/trending`),
  listTags: () =>
    req<{ tags: { name: string; count: number }[] }>(`/api/posts/tags`),
  searchUsers: (q: string) =>
    req<{ users: Array<{ id: string; name: string; avatarUrl: string | null }> }>(`/api/users/search?q=${encodeURIComponent(q)}`),
  authorStats: () =>
    req<{ stats: { totalPosts: number; totalLikes: number; totalComments: number; totalBookmarks: number; followers: number }; topPosts: Array<{ id: string; title: string; category: string; coverImage: string | null; createdAt: string; likes: number; comments: number; bookmarks: number; score: number }>; categoryStats: Record<string, { posts: number; likes: number }> }>(`/api/author/stats`),
  toggleLike: (id: string) =>
    req<{ liked: boolean; count: number }>(`/api/posts/${id}/like`, { method: 'POST' }),
  relatedPosts: (id: string) =>
    req<{ posts: Post[] }>(`/api/posts/${id}/related`),

  // BOOKMARKS
  toggleBookmark: (id: string) =>
    req<{ bookmarked: boolean }>(`/api/posts/${id}/bookmark`, { method: 'POST' }),
  listBookmarks: (params: { page?: number; limit?: number } = {}) => {
    const q = new URLSearchParams()
    if (params.page) q.set('page', String(params.page))
    if (params.limit) q.set('limit', String(params.limit))
    return req<{ posts: Post[]; total: number; page: number; limit: number; hasMore: boolean }>(
      `/api/bookmarks?${q.toString()}`,
    )
  },

  // FOLLOWS
  toggleFollow: (userId: string) =>
    req<{ following: boolean; followers: number }>(`/api/users/${userId}/follow`, { method: 'POST' }),
  listFollowing: () =>
    req<{ authors: Array<SessionUser & { _count: { posts: number; followers: number } }> }>(`/api/users/me/following`),

  // COMMENTS
  addComment: (body: { postId: string; text: string; parentId?: string }) =>
    req<{ comment: Comment }>('/api/comments', { method: 'POST', body: JSON.stringify(body) }),
  updateComment: (id: string, text: string) =>
    req<{ comment: Comment }>(`/api/comments/${id}`, { method: 'PUT', body: JSON.stringify({ text }) }),
  deleteComment: (id: string) =>
    req<{ ok: true }>(`/api/comments/${id}`, { method: 'DELETE' }),
  toggleReaction: (commentId: string, emoji: string) =>
    req<{ reacted: boolean }>(`/api/comments/${commentId}/reactions`, { method: 'POST', body: JSON.stringify({ emoji }) }),

  // ADMIN
  listUsers: () => req<{ users: Array<SessionUser & { _count: { posts: number; comments: number } }> }>('/api/admin/users'),
  deleteUser: (id: string) =>
    req<{ ok: true }>(`/api/users/${id}`, { method: 'DELETE' }),
}
