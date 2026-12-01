import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { unlockPrivateVideo } from '@/lib/private-videos'
import { rateLimit } from '@/lib/rate-limit'

/** POST { slug, password } → { ok: true, video } (Mux playback or Drive embed) when the password is right. */
export async function POST(req: Request) {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? h.get('x-real-ip') ?? 'unknown'
  if (!rateLimit(`video:${ip}`).ok) {
    return NextResponse.json({ ok: false, error: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 })
  }
  const body = (await req.json().catch(() => null)) as { slug?: unknown; password?: unknown } | null
  const slug = typeof body?.slug === 'string' ? body.slug : ''
  const password = typeof body?.password === 'string' ? body.password.slice(0, 200) : ''
  const video = slug && password ? unlockPrivateVideo(slug, password) : null
  if (!video) return NextResponse.json({ ok: false, error: 'Wrong password. Please try again.' }, { status: 401 })
  return NextResponse.json({ ok: true, video }, { headers: { 'Cache-Control': 'no-store' } })
}
