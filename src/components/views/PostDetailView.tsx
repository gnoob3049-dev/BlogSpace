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
import { LikeButton } from '@/components/solari/LikeButton'
import { toast } from 'sonner'
import { ArrowLeft, Clock, MessageSquare, Trash2, PenLine, Send, BookOpen } from 'lucide-react'
import { dateBoard, readingTime } from '@/lib/format'

export function PostDetailView({ id }: { id: string }) {
  const { navigate } = useRouter()
  const { user } = useAuth()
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

      {/* Markdown body */}
      <DisplayPanel className="p-5 sm:p-10">
        <div className="prose prose-solari max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
        </div>
      </DisplayPanel>

      {/* Endorsement bar */}
      <DisplayPanel className="p-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <StatusDot label="ENDORSE THIS DEPARTURE" />
        </div>
        <div className="flex items-center gap-4">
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
            <SolariTextarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              placeholder="WRITE YOUR MESSAGE..."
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
                onDelete={() => handleDeleteComment(c.id)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function CommentRow({
  comment,
  canDelete,
  onDelete,
}: {
  comment: Comment
  canDelete: boolean
  onDelete: () => void
}) {
  const { navigate } = useRouter()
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
            <span className="text-[0.6rem] text-amber-dim tracking-wider">{dateBoard(comment.createdAt)}</span>
          </div>
          <p className="text-[#c9a452] text-sm leading-relaxed whitespace-pre-wrap break-words">{comment.text}</p>
        </div>
        {canDelete && (
          <button
            onClick={onDelete}
            className="flap-button !px-2 !py-1.5 text-[0.6rem] !text-[#d97757] !border-[#5a2a20] hover:!bg-[#2e1408] shrink-0"
            aria-label="Delete comment"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </DisplayPanel>
  )
}
