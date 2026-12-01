import { Builder } from '@/builder/Builder'
import type { BeatCopy, RateCard, Settings } from '@/lib/types'
import { whatsappLink } from '@/lib/whatsapp'
import { Doodle } from '@/os/Doodle'
import { Sticker } from '@/os/Sticker'
import { Window } from '@/os/Window'
import { Lines } from '@/lib/lines'

const STEPS = [
  { n: '1', t: 'Answer six questions', d: 'Pick services, size and timing.' },
  { n: '2', t: 'See a live estimate', d: 'In LKR or USD, as you go.' },
  { n: '3', t: 'Hear back in a day', d: 'A real person, usually on WhatsApp.' },
]

export function Beat8Start({ rateCard, settings, copy }: { rateCard: RateCard; settings: Settings; copy: BeatCopy }) {
  const ways = [
    { href: whatsappLink(settings.whatsapp, '/'), label: 'WhatsApp', value: settings.phone, glyph: <WaGlyph />, tile: 'bg-[#25D366] text-white', external: true },
    { href: settings.bookingUrl, label: 'Book a call', value: '20 minutes, on us', glyph: <CalGlyph />, tile: 'bg-aqua text-white', external: true },
    { href: `mailto:${settings.email}`, label: 'Email', value: settings.email, glyph: <MailGlyph />, tile: 'bg-lilac text-ink', external: false },
  ]
  return (
    <section aria-labelledby="beat-start" className="relative mx-auto mt-24 max-w-[1536px] px-4 lg:mt-32 lg:px-6">
      <div className="relative overflow-hidden rounded-[32px] border border-hairline bg-gradient-to-br from-[#E7EFFF] via-window to-[#F0EAFF] p-5 shadow-window sm:p-8 lg:p-12">
        <span aria-hidden className="pointer-events-none absolute -bottom-40 -left-32 size-[460px] rounded-full bg-lime/35 blur-[110px]" />
        <span aria-hidden className="pointer-events-none absolute -right-20 -top-40 size-[420px] rounded-full bg-aqua/20 blur-[110px]" />

        <div className="relative grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-12">
          {/* Left: the promise, the steps, and the other ways in. */}
          <div className="grid content-start gap-8">
            <div className="grid gap-3">
              <p className="eyebrow">
                <span className="tabular-nums">09</span> · {copy.eyebrow}
              </p>
              <h2 id="beat-start" className="display text-[44px] text-ink sm:text-[56px] lg:text-[72px]">
                <Lines text={copy.title} />
              </h2>
              {copy.intro && <p className="max-w-[44ch] text-[17px] leading-relaxed text-ink/80">{copy.intro}</p>}
            </div>

            <ol className="relative grid gap-4">
              <span aria-hidden className="absolute bottom-5 left-[17px] top-5 w-px bg-gradient-to-b from-aqua/60 via-lilac/60 to-lime" />
              {STEPS.map((s) => (
                <li key={s.n} className="relative flex items-start gap-4">
                  <span className="relative grid size-9 shrink-0 place-items-center rounded-full border border-hairline bg-window font-mono text-[13px] font-semibold text-ink shadow-window">{s.n}</span>
                  <span className="grid pt-1 leading-tight">
                    <span className="text-[16px] font-semibold text-ink">{s.t}</span>
                    <span className="text-[14px] text-graphite">{s.d}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="grid gap-3">
              <p className="flex items-center gap-2 text-[14px] font-medium text-ink">
                Prefer to talk?
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-window/80 px-2.5 py-0.5 font-mono text-[11px] text-graphite">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#25D366] opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-[#25D366]" />
                  </span>
                  replies same day
                </span>
              </p>
              <ul className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1 2xl:grid-cols-3">
                {ways.map((w) => (
                  <li key={w.label}>
                    <a
                      href={w.href}
                      {...(w.external ? { target: '_blank', rel: 'noopener' } : {})}
                      className="group flex h-full items-center gap-3 rounded-2xl border border-hairline bg-window/90 p-3 shadow-[0_6px_18px_-12px_rgb(14_14_18/.35)] transition hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-window"
                    >
                      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${w.tile}`}>{w.glyph}</span>
                      <span className="grid min-w-0 leading-tight">
                        <span className="text-[14px] font-semibold text-ink">{w.label}</span>
                        <span className="truncate text-[12.5px] text-graphite">{w.value}</span>
                      </span>
                      <span aria-hidden className="ml-auto text-graphite transition group-hover:translate-x-0.5 group-hover:text-ink">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: the builder itself. */}
          <div className="relative">
            <Sticker accent="lime" rotate={6} className="absolute -top-3 right-6 z-30 hidden lg:inline-flex">Live estimate</Sticker>
            <Doodle shape="star" className="absolute -left-7 -top-6 z-30 hidden w-12 text-tangerine lg:block" />
            <Window title="new-project.brief" bodyClassName="p-0" draggable={false}>
              <Builder rateCard={rateCard} variant="inline" />
            </Window>
          </div>
        </div>
      </div>
    </section>
  )
}

function WaGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3Z" />
    </svg>
  )
}
function CalGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  )
}
function MailGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  )
}
