'use client'
import dynamic from 'next/dynamic'
import { useState, type FormEvent } from 'react'
import { track } from '@/lib/analytics'

const MuxPlayer = dynamic(() => import('@mux/mux-player-react'), { ssr: false })

type Video =
  | { kind: 'mux'; playbackId: string; tokens?: { playback: string; thumbnail: string; storyboard: string } }
  | { kind: 'drive'; embedUrl: string }

/** An anonymous per-browser ID, so Mux can count unique viewers (no personal data). */
function viewerId() {
  const k = 'asc-viewer-id'
  const fresh = `anon-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`
  try {
    const id = localStorage.getItem(k)
    if (id) return id
    localStorage.setItem(k, fresh)
  } catch {
    // storage blocked: count this visit on its own
  }
  return fresh
}

/** A video behind a password. Playback details only come back from the server after a correct password. */
export function LockedVideo({ slug, title }: { slug: string; title: string }) {
  const [password, setPassword] = useState('')
  const [video, setVideo] = useState<Video | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [viewer] = useState(() => (typeof window === 'undefined' ? '' : viewerId()))

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!password || busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/private-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, password }),
      })
      const data = (await res.json()) as { ok: boolean; video?: Video; error?: string }
      if (data.ok && data.video) {
        setVideo(data.video)
        track('Private video unlocked', { video: slug })
      } else {
        setError(data.error ?? 'Wrong password. Please try again.')
        track('Private video wrong password', { video: slug })
      }
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (video?.kind === 'mux') {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl border border-hairline bg-ink">
        <MuxPlayer
          playbackId={video.playbackId}
          tokens={video.tokens}
          streamType="on-demand"
          accentColor="#2E7BFF"
          title={title}
          // Labels every view in the Mux Data dashboard: views, watch time, % watched, finishes, country, device.
          metadata={{ video_id: slug, video_title: title, viewer_user_id: viewer, page_type: 'case-study' }}
          style={{ width: '100%', height: '100%', aspectRatio: '16 / 9' }}
        />
      </div>
    )
  }
  if (video?.kind === 'drive') {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl border border-hairline bg-ink">
        <iframe src={video.embedUrl} title={title} className="size-full" allow="autoplay; fullscreen" allowFullScreen />
      </div>
    )
  }

  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-2xl border border-hairline bg-ink p-6">
      <span aria-hidden className="pointer-events-none absolute -left-20 -top-24 size-80 rounded-full bg-aqua/30 blur-[90px]" />
      <span aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full bg-lilac/30 blur-[90px]" />
      <form onSubmit={submit} className="relative grid w-full max-w-[380px] justify-items-center gap-4 text-center">
        <span className="grid size-14 place-items-center rounded-2xl border border-white/15 bg-white/10 text-white">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <rect x="4" y="10" width="16" height="11" rx="2.5" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <div className="grid gap-1">
          <p className="text-[18px] font-semibold text-white">This video is private</p>
          <p className="text-[14px] text-white/65">Enter the password to watch.</p>
        </div>
        <label htmlFor={`pw-${slug}`} className="sr-only">Password</label>
        <div className="flex w-full gap-2">
          <input
            id={`pw-${slug}`}
            type="password"
            autoComplete="off"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-invalid={!!error}
            aria-describedby={error ? `pw-err-${slug}` : undefined}
            className="h-11 min-w-0 flex-1 rounded-pill border border-white/20 bg-white/10 px-4 text-[15px] text-white placeholder:text-white/45"
          />
          <button type="submit" disabled={busy || !password} className="btn-aqua h-11 px-5 text-[15px]">
            {busy ? 'Checking…' : 'Watch'}
          </button>
        </div>
        {error && <p id={`pw-err-${slug}`} role="alert" className="text-[14px] text-[#FFB4A6]">{error}</p>}
      </form>
    </div>
  )
}
