'use client'

import { useEffect, useRef, useState } from 'react'
import { api, type Post } from '@/lib/api/client'
import { useRouter } from '@/store/router'
import { useAuth, isAuthor } from '@/store/auth'
import { DisplayPanel, GrooveDivider, StatusDot } from '@/components/solari/DisplayPanel'
import { FlapButton } from '@/components/solari/FlapButton'
import { FlapText } from '@/components/solari/FlapText'
import { SolariInput, SolariTextarea, SolariLabel } from '@/components/solari/Inputs'
import { MarkdownToolbar } from '@/components/solari/MarkdownToolbar'
import { toast } from 'sonner'
import { ArrowLeft, Save, Loader2, Eye } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const CATEGORIES = ['Tech', 'Lifestyle', 'Education', 'Design', 'Travel']

export function PostEditorView({ postId }: { postId?: string }) {
  const { navigate } = useRouter()
  const { user } = useAuth()
  const isEditing = !!postId

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Tech')
  const [tags, setTags] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [showPreview, setShowPreview] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!isAuthor(user)) return
    if (!isEditing) return
    let active = true
    ;(async () => {
      setLoading(true)
      try {
        const res = await api.getPost(postId!)
        if (!active) return
        setTitle(res.post.title)
        setCategory(res.post.category)
        setTags(res.post.tags ?? '')
        setCoverImage(res.post.coverImage ?? '')
        setContent(res.post.content)
      } catch {
        toast.error('Could not load post for editing')
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [postId, isEditing, user])

  if (!isAuthor(user)) {
    return (
      <DisplayPanel className="p-12 text-center">
        <p className="text-[#d97757] tracking-[0.2em] text-sm">ACCESS DENIED</p>
        <p className="text-amber-dim text-xs mt-2 tracking-widest">AUTHORS AND ADMINS ONLY</p>
        <FlapButton className="mt-4" onClick={() => navigate({ name: 'home' })}>
          <ArrowLeft className="w-4 h-4" /> RETURN
        </FlapButton>
      </DisplayPanel>
    )
  }

  const handleSubmit = async () => {
    if (title.trim().length < 3) {
      toast.error('Title must be at least 3 characters')
      return
    }
    if (content.trim().length < 10) {
      toast.error('Content must be at least 10 characters')
      return
    }
    setSaving(true)
    try {
      let saved: Post
      if (isEditing) {
        const res = await api.updatePost(postId!, {
          title: title.trim(),
          content: content.trim(),
          category,
          tags: tags.trim(),
          coverImage: coverImage.trim(),
        })
        saved = res.post
        toast.success('Post updated')
      } else {
        const res = await api.createPost({
          title: title.trim(),
          content: content.trim(),
          category,
          tags: tags.trim() || undefined,
          coverImage: coverImage.trim() || undefined,
        })
        saved = res.post
        toast.success('Post published — now departing')
      }
      navigate({ name: 'post', id: saved.id })
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save post')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(isEditing ? { name: 'post', id: postId! } : { name: 'home' })}
        className="flap-button !px-3 !py-2 text-[0.65rem] uppercase"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> BACK
      </button>

      <div className="flex items-center gap-3">
        <StatusDot label={isEditing ? 'EDITING ENTRY' : 'NEW DEPARTURE'} />
        <div className="flex-1 groove-divider" />
      </div>

      <h1 className="text-2xl sm:text-3xl text-[#f5c265] text-amber-glow tracking-wide">
        <FlapText text={isEditing ? 'EDIT POST' : 'WRITE A POST'} stagger={30} />
      </h1>

      {loading ? (
        <DisplayPanel className="p-8">
          <div className="h-4 bg-[#1f1f1f] w-1/3 animate-pulse mb-3" />
          <div className="h-10 bg-[#1a1a1a] w-full animate-pulse" />
        </DisplayPanel>
      ) : (
        <DisplayPanel className="p-5 sm:p-7 space-y-5">
          {/* Title */}
          <div>
            <SolariLabel>Title</SolariLabel>
            <SolariInput
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="THE QUIET LOGIC OF SPLIT-FLAP DISPLAYS"
              maxLength={120}
            />
          </div>

          {/* Category + Cover image */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <SolariLabel>Category</SolariLabel>
              <div className="flex gap-1.5 flex-wrap">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`flap-button !px-3 !py-2 text-[0.6rem] uppercase tracking-widest ${
                      category === c ? '!bg-[#241d0a] !text-[#f5c265] !border-[#5a4a20]' : ''
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <SolariLabel>Cover Image URL</SolariLabel>
              <SolariInput
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://..."
                type="url"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <SolariLabel>Tags (comma-separated)</SolariLabel>
            <SolariInput
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="hardware, analog, design"
              maxLength={200}
            />
            <p className="text-amber-dim text-[0.55rem] tracking-widest mt-1">
              ADD KEYWORDS TO HELP TRAVELLERS FIND THIS DEPARTURE
            </p>
          </div>

          {/* Cover preview */}
          {coverImage && (
            <div className="relative h-40 border border-[#333] overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={coverImage} alt="cover preview" className="w-full h-full object-cover solari-avatar opacity-75" />
              <span className="absolute top-2 left-2 category-tag">PREVIEW</span>
            </div>
          )}

          <GrooveDivider />

          {/* Markdown editor + preview toggle */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <SolariLabel className="!mb-0">Content (Markdown)</SolariLabel>
              <button
                onClick={() => setShowPreview((s) => !s)}
                className="flap-button !px-2.5 !py-1 text-[0.6rem] uppercase"
              >
                <Eye className="w-3 h-3" />
                {showPreview ? 'EDIT' : 'PREVIEW'}
              </button>
            </div>
            {showPreview ? (
              <DisplayPanel className="p-5 min-h-[320px]">
                <div className="prose prose-solari max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{content || '*Nothing to preview yet.*'}</ReactMarkdown>
                </div>
              </DisplayPanel>
            ) : (
              <div className="border border-[#333]">
                <MarkdownToolbar value={content} onChange={setContent} textareaRef={textareaRef} />
                <SolariTextarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={14}
                  className="!border-0 !rounded-none"
                  placeholder={'# Heading\n\nWrite your post in **markdown**...\n\n- list item\n- another item'}
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <FlapButton variant="ghost" onClick={() => navigate({ name: 'home' })}>
              CANCEL
            </FlapButton>
            <FlapButton variant="accent" size="lg" onClick={handleSubmit} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> SAVING...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> {isEditing ? 'UPDATE' : 'PUBLISH'}
                </>
              )}
            </FlapButton>
          </div>
        </DisplayPanel>
      )}
    </div>
  )
}
