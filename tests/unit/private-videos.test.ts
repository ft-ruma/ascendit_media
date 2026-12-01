import { generateKeyPairSync, createVerify } from 'node:crypto'
import { afterEach, describe, expect, it } from 'vitest'
import { privateVideoFor, unlockPrivateVideo } from '@/lib/private-videos'

const SLUG = 'sri-lanka-athletics'
const ENV = ['PRIVATE_VIDEO_SLA_PASSWORD', 'PRIVATE_VIDEO_SLA_MUX_PLAYBACK_ID', 'MUX_SIGNING_KEY_ID', 'MUX_SIGNING_PRIVATE_KEY'] as const
const saved = Object.fromEntries(ENV.map((k) => [k, process.env[k]]))
afterEach(() => {
  for (const k of ENV) {
    if (saved[k] === undefined) delete process.env[k]
    else process.env[k] = saved[k]
  }
})

describe('private videos', () => {
  it('exposes only the title publicly', () => {
    expect(privateVideoFor(SLUG)).toEqual({ title: expect.any(String) })
    expect(privateVideoFor('nope')).toBeNull()
  })

  it('rejects a wrong or missing password, and refuses when no password is configured', () => {
    process.env.PRIVATE_VIDEO_SLA_PASSWORD = 'secret'
    expect(unlockPrivateVideo(SLUG, 'wrong')).toBeNull()
    expect(unlockPrivateVideo(SLUG, '')).toBeNull()
    delete process.env.PRIVATE_VIDEO_SLA_PASSWORD
    expect(unlockPrivateVideo(SLUG, 'secret')).toBeNull()
  })

  it('falls back to Google Drive when no Mux playback ID is set', () => {
    process.env.PRIVATE_VIDEO_SLA_PASSWORD = 'secret'
    delete process.env.PRIVATE_VIDEO_SLA_MUX_PLAYBACK_ID
    expect(unlockPrivateVideo(SLUG, 'secret')).toMatchObject({ kind: 'drive', embedUrl: expect.stringContaining('/preview') })
  })

  it('returns signed Mux tokens that verify against the public key', () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
    process.env.PRIVATE_VIDEO_SLA_PASSWORD = 'secret'
    process.env.PRIVATE_VIDEO_SLA_MUX_PLAYBACK_ID = 'abc123'
    process.env.MUX_SIGNING_KEY_ID = 'key1'
    process.env.MUX_SIGNING_PRIVATE_KEY = Buffer.from(privateKey.export({ type: 'pkcs1', format: 'pem' })).toString('base64')
    const v = unlockPrivateVideo(SLUG, 'secret')
    if (v?.kind !== 'mux' || !v.tokens) throw new Error('expected signed mux playback')
    expect(v.playbackId).toBe('abc123')
    for (const [name, aud] of [['playback', 'v'], ['thumbnail', 't'], ['storyboard', 's']] as const) {
      const [h, p, sig] = v.tokens[name].split('.')
      expect(createVerify('RSA-SHA256').update(`${h}.${p}`).verify(publicKey, Buffer.from(sig, 'base64url'))).toBe(true)
      const payload = JSON.parse(Buffer.from(p, 'base64url').toString())
      expect(payload).toMatchObject({ sub: 'abc123', aud })
      expect(payload.exp).toBeGreaterThan(Date.now() / 1000)
      expect(JSON.parse(Buffer.from(h, 'base64url').toString())).toMatchObject({ alg: 'RS256', kid: 'key1' })
    }
  })
})
