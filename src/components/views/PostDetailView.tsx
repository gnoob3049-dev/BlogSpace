'use client'

import { useEffect, useState, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { api, type PostWithComments, type Comment } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { useAuth, isAuthor } from '@/store/auth'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText, FlapScramble } from '@/components/solari/FlapText'
import { SolariInput, SolariTextarea, SolariLabel } from '@/components/solari/Inputs'
import { MentionTextarea, RenderCommentText } from '@/components/solari/MentionTextarea'
import { CommentReactions } from '@/components/solari/CommentReactions'
import { LikeButton } from '@/components/solari/LikeButton'
import { ShareButton } from '@/components/solari/ShareButton'
import { BookmarkButton } from '@/components/solari/BookmarkButton'
import { FollowButton } from '@/components/solari/FollowButton'
import { ReadingProgress } from '@/components/solari/ReadingProgress'
import { RelatedPosts } from '@/components/solari/RelatedPosts'
import { PostTOC } from '@/components/solari/PostTOC'
import { SeriesStrip } from '@/components/solari/SeriesStrip'
import { useRecentlyViewed } from '@/hooks/use-recently-viewed'
import { toast } from 'sonner'
import { ArrowLeft, Clock, MessageSquare, Trash2, PenLine, Send, BookOpen, Check, X, MessageCircle } from 'lucide-react'
import { dateBoard, readingTime, slugify } from '@/lib/format'

export function PostDetailView({ id }: { id: string }) {
  const { navigate } = useRouter()
  const { user } = useAuth()
  const { addRecent } = useRecentlyViewed()
  const [post, setPost] = useState<PostWithComments | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // comment form
  const [commentText, setCommentText] = useState('')
  const [posting, setPosting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getPost(id)
      setPost(res.post)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load post')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  // Track recently viewed when post loads
  useEffect(() => {
    if (post) {
      addRecent({
        id: post.id,
        title: post.title,
        category: post.category,
        coverImage: post.coverImage,
        authorName: post.author.name,
      })
    }
  }, [post, addRecent])

  const handleComment = async () => {
    if (!user) {
      toast.error('Please log in to comment')
      navigate({ name: 'login' })
      return
    }
    if (!commentText.trim()) {
      toast.error('Comment cannot be empty')
      return
    }
    setPosting(true)
    try {
      const res = await api.addComment({ postId: id, text: commentText.trim() })
      setPost((prev) =>
        prev ? { ...prev, comments: [res.comment, ...prev.comments] } : prev,
      )
      setCommentText('')
      toast.success('Comment posted')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to post comment')
    } finally {
      setPosting(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!post) return
    try {
      await api.deleteComment(commentId)
      setPost((prev) =>
        prev ? { ...prev, comments: prev.comments.filter((c) => c.id !== commentId) } : prev,
      )
      toast.success('Comment removed')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete comment')
    }
  }

  const handleEditComment = async (commentId: string, newText: string) => {
    try {
      const res = await api.updateComment(commentId, newText)
      setPost((prev) => {
        if (!prev) return prev
        const mapComment = (c: Comment): Comment =>
          c.id === commentId ? res.comment : { ...c, replies: c.replies?.map(mapComment) }
        return { ...prev, comments: prev.comments.map(mapComment) }
      })
      toast.success('Comment updated')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to update comment')
    }
  }

  const handleReply = async (parentId: string, text: string) => {
    if (!user) {
      toast.error('Please log in to reply')
      navigate({ name: 'login' })
      return
    }
    try {
      const res = await api.addComment({ postId: id, text, parentId })
      setPost((prev) => {
        if (!prev) return prev
        const addReply = (c: Comment): Comment =>
          c.id === parentId
            ? { ...c, replies: [...(c.replies ?? []), res.comment] }
            : { ...c, replies: c.replies?.map(addReply) }
        return { ...prev, comments: prev.comments.map(addReply) }
      })
      toast.success('Reply posted')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to post reply')
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-24 bg-[#1f1f1f] animate-pulse" />
        <DisplayPanel className="p-8">
          <div className="h-8 bg-[#1f1f1f] w-3/4 animate-pulse mb-4" />
          <div className="h-4 bg-[#1a1a1a] w-1/2 animate-pulse" />
        </DisplayPanel>
      </div>
    )
  }

  if (error || !post) {
    return (
      <DisplayPanel className="p-12 text-center">
        <p className="text-[#d97757] tracking-[0.2em] text-sm">{error ?? 'POST NOT FOUND'}</p>
        <FlapButton className="mt-4" onClick={() => navigate({ name: 'home' })}>
          <ArrowLeft className="w-4 h-4" /> RETURN TO BOARD
        </FlapButton>
      </DisplayPanel>
    )
  }

  const canEdit = isAuthor(user) && (user?.id === post.authorId || user?.role === 'admin')

  return (
    <div className="space-y-6">
      <ReadingProgress />
      <button
        onClick={() => navigate({ name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> ALL DEPARTURES
      </button>

      {/* Article header */}
      <DisplayPanel glow className="overflow-hidden">
        {post.coverImage && (
          <div className="relative h-56 sm:h-72 border-b border-[#333] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover solari-avatar opacity-75" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />
            <span className="category-tag absolute top-3 left-3">{post.category}</span>
          </div>
        )}
        <div className="p-5 sm:p-8 relative z-10">
          {!post.coverImage && (
            <span className="category-tag mb-4 inline-flex">{post.category}</span>
          )}
          <h1 className="text-2xl sm:text-4xl text-[#f5c265] text-amber-glow tracking-wide leading-tight">
            <FlapText text={post.title} stagger={25} />
          </h1>

          <GrooveDivider className="my-5" />

          {/* Author + meta row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate({ name: 'author', id: post.author.id })}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                {post.author.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.author.avatarUrl} alt={post.author.name} className="w-10 h-10 solari-avatar object-cover" />
                ) : (
                  <span className="w-10 h-10 digit-housing flex items-center justify-center text-[#e8a840]">
                    {post.author.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="flex flex-col items-start">
                  <span className="text-[0.6rem] text-amber-dim tracking-[0.2em] uppercase">Conductor</span>
                  <span className="text-sm text-[#e8a840]">{post.author.name}</span>
                </div>
              </button>
              {user && user.id !== post.author.id && (
                <FollowButton
                  authorId={post.author.id}
                  initialFollowing={!!post.author.following}
                  initialFollowers={post.author.followerCount ?? 0}
                  authorName={post.author.name}
                />
              )}
            </div>

            <div className="flex items-center gap-4 text-[0.65rem] text-amber-dim tracking-wider">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {dateBoard(post.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                {readingTime(post.content)} MIN READ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                {post.comments.length}
              </span>
              {canEdit && (
                <FlapButton size="sm" variant="ghost" onClick={() => navigate({ name: 'edit', id: post.id })}>
                  <PenLine className="w-3.5 h-3.5" /> EDIT
                </FlapButton>
              )}
            </div>
          </div>
        </div>
      </DisplayPanel>

      {/* Markdown body + TOC sidebar */}
      <div className="flex gap-6">
        <DisplayPanel className="p-5 sm:p-10 flex-1 min-w-0">
          <div className="prose prose-solari max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => <h1 id={slugify(String(children))}>{children}</h1>,
                h2: ({ children }) => <h2 id={slugify(String(children))}>{children}</h2>,
                h3: ({ children }) => <h3 id={slugify(String(children))}>{children}</h3>,
              }}
            >{post.content}</ReactMarkdown>
          </div>
        </DisplayPanel>
        <div className="hidden xl:block w-56 shrink-0">
          <PostTOC markdown={post.content} />
        </div>
      </div>

      {/* Endorsement bar */}
      <DisplayPanel className="p-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <StatusDot label="ENDORSE THIS DEPARTURE" />
        </div>
        <div className="flex items-center gap-4">
          <ShareButton postId={post.id} />
          <div className="h-6 w-px bg-[#333]" />
          <BookmarkButton postId={post.id} initialBookmarked={!!post.bookmarked} size="md" />
          <div className="h-6 w-px bg-[#333]" />
          <div className="flex items-center gap-2 text-[0.7rem] text-amber-dim tracking-widest uppercase">
            <MessageSquare className="w-3.5 h-3.5" />
            {post.comments.length} NOTES
          </div>
          <div className="h-6 w-px bg-[#333]" />
          <LikeButton
            postId={post.id}
            initialLiked={!!post.liked}
            initialCount={post.likeCount ?? 0}
            size="md"
          />
        </div>
      </DisplayPanel>

      {/* Series strip — if post belongs to a series */}
      {post.series && (
        <SeriesStrip seriesName={post.series} currentPostId={post.id} />
      )}

      {/* Comments */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <StatusDot label="COMMENTS" />
          <span className="text-[0.7rem] text-amber-dim tracking-widest">{post.comments.length} ENTRIES</span>
          <div className="flex-1 groove-divider" />
        </div>

        {/* Comment form */}
        {user ? (
          <DisplayPanel className="p-4 mb-4">
            <SolariLabel>LEAVE A COMMENT — {user.name.toUpperCase()}</SolariLabel>
            <MentionTextarea
              value={commentText}
              onChange={setCommentText}
              rows={3}
              placeholder="WRITE YOUR MESSAGE... USE @ TO MENTION"
            />
            <div className="flex justify-end mt-3">
              <FlapButton size="sm" variant="accent" onClick={handleComment} disabled={posting}>
                <Send className="w-3.5 h-3.5" />
                {posting ? 'POSTING...' : 'POST COMMENT'}
              </FlapButton>
            </div>
          </DisplayPanel>
        ) : (
          <DisplayPanel className="p-5 mb-4 text-center">
            <p className="text-amber-dim text-xs tracking-widest mb-3">
              <FlapScramble text="LOG IN REQUIRED TO COMMENT" duration={900} />
            </p>
            <FlapButton size="sm" variant="accent" onClick={() => navigate({ name: 'login' })}>
              PROCEED TO LOGIN
            </FlapButton>
          </DisplayPanel>
        )}

        {/* Comment list */}
        <div className="space-y-3">
          {post.comments.length === 0 ? (
            <DisplayPanel className="p-6 text-center">
              <p className="text-amber-dim text-xs tracking-[0.2em]">NO COMMENTS YET — BE THE FIRST</p>
            </DisplayPanel>
          ) : (
            post.comments.map((c) => (
              <CommentRow
                key={c.id}
                comment={c}
                canDelete={!!user && (user.id === c.authorId || user.role === 'admin')}
                canEdit={!!user && user.id === c.authorId}
                canReply={!!user}
                currentUserId={user?.id}
                onDelete={() => handleDeleteComment(c.id)}
                onEdit={(text) => handleEditComment(c.id, text)}
                onReply={(text) => handleReply(c.id, text)}
              />
            ))
          )}
        </div>
      </div>

      {/* Related posts */}
      <RelatedPosts postId={post.id} category={post.category} />
    </div>
  )
}

function CommentRow({
  comment,
  canDelete,
  canEdit,
  canReply,
  currentUserId,
  onDelete,
  onEdit,
  onReply,
}: {
  comment: Comment
  canDelete: boolean
  canEdit: boolean
  canReply: boolean
  currentUserId?: string
  onDelete: () => void
  onEdit: (text: string) => Promise<void>
  onReply: (text: string) => Promise<void>
}) {
  const { navigate } = useRouter()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(comment.text)
  const [saving, setSaving] = useState(false)
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [replyText, setReplyText] = useState('')

  const startEdit = () => {
    setDraft(comment.text)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setDraft(comment.text)
  }

  const saveEdit = async () => {
    if (!draft.trim()) return
    setSaving(true)
    await onEdit(draft.trim())
    setSaving(false)
    setEditing(false)
  }

  const submitReply = async () => {
    if (!replyText.trim()) return
    await onReply(replyText.trim())
    setReplyText('')
    setShowReplyForm(false)
  }

  const isEdited = comment.updatedAt !== comment.createdAt
  const replies = comment.replies ?? []

  return (
    <DisplayPanel className="p-4">
      <div className="flex items-start gap-3">
        {comment.author.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={comment.author.avatarUrl} alt={comment.author.name} className="w-8 h-8 solari-avatar object-cover shrink-0" />
        ) : (
          <span className="w-8 h-8 digit-housing flex items-center justify-center text-[#e8a840] text-xs shrink-0">
            {comment.author.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <button
              onClick={() => navigate({ name: 'author', id: comment.author.id })}
              className="text-[#e8a840] text-sm hover:opacity-80"
            >
              {comment.author.name}
            </button>
            <div className="flex items-center gap-2">
              {isEdited && !editing && (
                <span className="text-[0.5rem] text-amber-dim tracking-widest uppercase opacity-60">EDITED</span>
              )}
              <span className="text-[0.6rem] text-amber-dim tracking-wider">{dateBoard(comment.createdAt)}</span>
            </div>
          </div>
          {editing ? (
            <div className="space-y-2">
              <SolariTextarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={2}
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={cancelEdit}
                  className="flap-button !px-2.5 !py-1.5 text-[0.6rem] uppercase inline-flex items-center gap-1"
                  disabled={saving}
                >
                  <X className="w-3 h-3" /> Cancel
                </button>
                <button
                  onClick={saveEdit}
                  className="flap-button !px-2.5 !py-1.5 text-[0.6rem] uppercase !bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20] inline-flex items-center gap-1"
                  disabled={saving || !draft.trim()}
                >
                  <Check className="w-3 h-3" /> {saving ? '...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-[#c9a452] text-sm leading-relaxed whitespace-pre-wrap break-words"><RenderCommentText text={comment.text} /></p>
          )}
          {/* Reactions */}
          {!editing && (
            <CommentReactions
              commentId={comment.id}
              reactions={comment.reactions ?? []}
              currentUserId={currentUserId}
            />
          )}
          {/* Reply button */}
          {!editing && canReply && (
            <button
              onClick={() => setShowReplyForm((s) => !s)}
              className="mt-2 inline-flex items-center gap-1 text-[0.6rem] text-amber-dim hover:text-[#e8a840] tracking-widest uppercase transition-colors"
            >
              <MessageCircle className="w-3 h-3" />
              {showReplyForm ? 'CANCEL' : 'REPLY'}
            </button>
          )}
          {/* Reply form */}
          {showReplyForm && (
            <div className="mt-2 space-y-2">
              <MentionTextarea
                value={replyText}
                onChange={setReplyText}
                rows={2}
                placeholder={`REPLY TO ${comment.author.name.toUpperCase()}... USE @ TO MENTION`}
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => { setShowReplyForm(false); setReplyText('') }}
                  className="flap-button !px-2.5 !py-1.5 text-[0.6rem] uppercase inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> Cancel
                </button>
                <button
                  onClick={submitReply}
                  className="flap-button !px-2.5 !py-1.5 text-[0.6rem] uppercase !bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20] inline-flex items-center gap-1"
                  disabled={!replyText.trim()}
                >
                  <Send className="w-3 h-3" /> REPLY
                </button>
              </div>
            </div>
          )}
          {/* Nested replies */}
          {replies.length > 0 && (
            <div className="mt-3 space-y-2 pl-4 border-l border-[#2a2a2a]">
              {replies.map((r) => (
                <div key={r.id} className="flex items-start gap-2">
                  {r.author.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.author.avatarUrl} alt={r.author.name} className="w-6 h-6 solari-avatar object-cover shrink-0" />
                  ) : (
                    <span className="w-6 h-6 digit-housing flex items-center justify-center text-[0.6rem] text-[#e8a840] shrink-0">
                      {r.author.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <button
                        onClick={() => navigate({ name: 'author', id: r.author.id })}
                        className="text-[#e8a840] text-xs hover:opacity-80"
                      >
                        {r.author.name}
                      </button>
                      {r.updatedAt !== r.createdAt && (
                        <span className="text-[0.45rem] text-amber-dim tracking-widest uppercase opacity-60">EDITED</span>
                      )}
                      <span className="text-[0.5rem] text-amber-dim tracking-wider">{dateBoard(r.createdAt)}</span>
                    </div>
                    <p className="text-[#b08a38] text-xs leading-relaxed whitespace-pre-wrap break-words"><RenderCommentText text={r.text} /></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {!editing && (canDelete || canEdit) && (
          <div className="flex items-center gap-1 shrink-0">
            {canEdit && (
              <button
                onClick={startEdit}
                className="flap-button !px-2 !py-1.5 text-[0.6rem] !text-[#8a6a28] hover:!text-[#e8a840] hover:!bg-[#1c1c1c]"
                aria-label="Edit comment"
              >
                <PenLine className="w-3.5 h-3.5" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={onDelete}
                className="flap-button !px-2 !py-1.5 text-[0.6rem] !text-[#d97757] !border-[#5a2a20] hover:!bg-[#2e1408]"
                aria-label="Delete comment"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </DisplayPanel>
  )
}
