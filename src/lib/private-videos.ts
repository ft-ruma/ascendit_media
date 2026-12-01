import 'server-only'
import { createSign, timingSafeEqual } from 'node:crypto'

/**
 * Password-protected project videos, keyed by case-study slug. Server only: playback
 * details never reach the browser until the right password is sent.
 *
 * Hosting: Mux when its playback ID env var is set (real watch-time analytics in the
 * Mux dashboard, and signed playback so the video cannot be watched without the
 * password), otherwise the Google Drive fallback.
 */
type VideoConfig = {
  title: string
  passwordEnv: string
  muxPlaybackIdEnv: string
  driveFileId?: string
}

const VIDEOS: Record<string, VideoConfig> = {
  'sri-lanka-athletics': {
    title: 'Sri Lankan Athletics Database and Website',
    passwordEnv: 'PRIVATE_VIDEO_SLA_PASSWORD',
    muxPlaybackIdEnv: 'PRIVATE_VIDEO_SLA_MUX_PLAYBACK_ID',
    driveFileId: '1mn2cWB5njTKKAmQbOZPWIXbTQhtp_BG0',
  },
}

export type UnlockedVideo =
  | { kind: 'mux'; playbackId: string; tokens?: { playback: string; thumbnail: string; storyboard: string } }
  | { kind: 'drive'; embedUrl: string }

/** Public info only (safe to render into the page). */
export function privateVideoFor(slug: string) {
  const v = VIDEOS[slug]
  return v ? { title: v.title } : null
}

/** Playback details when the password matches, otherwise null. */
export function unlockPrivateVideo(slug: string, password: string): UnlockedVideo | null {
  const v = VIDEOS[slug]
  const expected = v && process.env[v.passwordEnv]
  if (!v || !expected) return null
  const a = Buffer.from(password)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null

  const playbackId = process.env[v.muxPlaybackIdEnv]
  if (playbackId) {
    const keyId = process.env.MUX_SIGNING_KEY_ID
    const key = process.env.MUX_SIGNING_PRIVATE_KEY
    if (!keyId || !key) return { kind: 'mux', playbackId } // public playback ID
    return {
      kind: 'mux',
      playbackId,
      tokens: {
        playback: muxToken(playbackId, 'v', keyId, key),
        thumbnail: muxToken(playbackId, 't', keyId, key),
        storyboard: muxToken(playbackId, 's', keyId, key),
      },
    }
  }
  if (v.driveFileId) return { kind: 'drive', embedUrl: `https://drive.google.com/file/d/${v.driveFileId}/preview` }
  return null
}

const b64url = (s: string | Buffer) => Buffer.from(s).toString('base64url')

/**
 * A Mux signed-playback JWT (RS256). `aud`: v = video, t = thumbnail, s = storyboard.
 * The private key is the base64 string Mux shows when you create a signing key.
 * Valid for 6 hours: long enough to finish watching, short enough that a copied link dies.
 */
function muxToken(playbackId: string, aud: 'v' | 't' | 's', keyId: string, privateKeyB64: string) {
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: keyId }))
  const payload = b64url(JSON.stringify({ sub: playbackId, aud, exp: Math.floor(Date.now() / 1000) + 6 * 60 * 60, kid: keyId }))
  const pem = privateKeyB64.includes('BEGIN') ? privateKeyB64 : Buffer.from(privateKeyB64, 'base64').toString('utf8')
  const sig = createSign('RSA-SHA256').update(`${header}.${payload}`).sign(pem)
  return `${header}.${payload}.${b64url(sig)}`
}
