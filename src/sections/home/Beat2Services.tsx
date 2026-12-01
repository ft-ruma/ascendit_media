import Link from 'next/link'
import { Fragment } from 'react'
import { accentBg, accentSoft } from '@/lib/pillars'
import type { Accent, BeatCopy, Pillar } from '@/lib/types'
import { AppIcon } from '@/os/AppIcon'
import { Doodle } from '@/os/Doodle'
import { Price } from '@/os/Price'
import { Reveal } from '@/os/Reveal'
import { StartButton } from '@/os/StartButton'

const GLYPH: Record<string, string> = { retail: 'Rd', software: '</>', web: 'www', brand: 'Aa' }
const FILE: Record<string, string> = { retail: 'retail-design.app', software: 'software.app', web: 'web.app', brand: 'brand.app' }
const RING: Record<Accent, string> = {
  tangerine: 'hover:border-tangerine/70',
  lilac: 'hover:border-lilac',
  aqua: 'hover:border-aqua/60',
  lime: 'hover:border-[#9BC53D]',
}

/** Title with its last line circled by hand (CMS line breaks still apply). */
function CircledTitle({ text }: { text: string }) {
  const lines = text.split('\n')
  const last = lines.pop() ?? ''
  return (
    <>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {l}
          <br />
        </Fragment>
      ))}
      <span className="relative inline-block whitespace-nowrap">
        {last}
        <Doodle shape="circle" className="absolute -left-[12%] -top-[14%] h-[150%] w-[124%] text-lilac" delay={0.5} />
      </span>
    </>
  )
}

export function Beat2Services({ pillars, copy }: { pillars: Pillar[]; copy: BeatCopy }) {
  return (
    <section aria-labelledby="beat-services" className="relative mx-auto mt-24 max-w-[1536px] px-4 lg:mt-16 lg:px-6">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        {/* Left rail: the pitch, sticky while the cards scroll past. */}
        <header className="lg:col-span-4">
          <div className="grid gap-5 lg:sticky lg:top-24">
            <p className="eyebrow">
              <span className="tabular-nums">02</span> · {copy.eyebrow}
            </p>
            <h2 id="beat-services" className="display text-[44px] text-ink sm:text-[56px] lg:text-[72px]">
              <CircledTitle text={copy.title} />
            </h2>
            {copy.intro && <p className="max-w-[42ch] text-[17px] leading-relaxed text-ink/85">{copy.intro}</p>}

            {/* The "one crew" idea as a picture: four crafts feeding one launch. */}
            <div className="mt-2 rounded-window border border-hairline bg-window p-5 shadow-window">
              <div className="flex items-center gap-2">
                {pillars.map((p) => (
                  <span key={p.key} className={`size-3 rounded-full border border-ink/10 ${accentBg[p.accent]}`} />
                ))}
                <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-hairline via-ink/20 to-hairline" />
                <span className="rounded-pill bg-ink px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-window">1 team</span>
              </div>
              <ul className="mt-4 grid gap-2 text-[15px] text-ink">
                {['One brief, one project lead', 'One timeline, one invoice', 'Bundle two or more and save'].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span aria-hidden className="grid size-5 place-items-center rounded-full bg-lime/70 text-[11px]">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
              <StartButton source="home-services" className="btn-aqua mt-5 h-11 w-full text-[15px]">
                Build my bundle
              </StartButton>
            </div>
          </div>
        </header>

        {/* Four crafts as a 2 × 2 grid of app cards. */}
        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:gap-5">
          {pillars.map((p, i) => (
            <li key={p.key} className={i % 2 ? 'lg:translate-y-10' : ''}>
              <Reveal delay={i * 0.08} className="h-full">
                <Link
                  href={`/services/${p.slug}`}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-hairline bg-window shadow-window transition duration-300 hover:-translate-y-1 hover:shadow-lift ${RING[p.accent]}`}
                >
                  <span aria-hidden className={`absolute inset-x-0 top-0 h-1.5 origin-left scale-x-[.18] transition-transform duration-500 group-hover:scale-x-100 ${accentBg[p.accent]}`} />
                  <div className="flex items-center justify-between px-6 pt-6">
                    <AppIcon glyph={GLYPH[p.key] ?? p.name.slice(0, 2)} accent={p.accent} className="size-12 text-[15px]" />
                    <span className="font-mono text-[12px] text-graphite">
                      <span className="tabular-nums">0{i + 1}</span> / {FILE[p.key] ?? `${p.slug}.app`}
                    </span>
                  </div>
                  <div className="grid gap-2 px-6 pt-5">
                    <h3 className="text-[28px] font-semibold tracking-tight text-ink">{p.name}</h3>
                    <p className="max-w-[36ch] text-[16px] leading-snug text-ink/80">{p.oneLiner}</p>
                  </div>
                  <ul className="mb-6 mt-5 grid gap-2 px-6 text-[14px] text-ink">
                    {p.capabilities.slice(0, 4).map((c) => (
                      <li key={c} className="flex items-start gap-2.5">
                        <span aria-hidden className={`mt-[7px] size-1.5 shrink-0 rounded-full ${accentBg[p.accent]}`} />
                        {c}
                      </li>
                    ))}
                  </ul>
                  <div className={`mt-auto flex items-center justify-between gap-4 px-6 py-4 transition-colors ${accentSoft[p.accent]}`}>
                    <p className="text-[13px] text-graphite">
                      from <Price lkr={p.fromPriceLKR} usd={p.fromPriceUSD} className="text-[18px] font-semibold text-ink" />
                    </p>
                    <span className="inline-flex items-center gap-2 rounded-pill bg-window px-3.5 py-1.5 text-[13px] font-medium text-ink shadow-[0_4px_12px_-8px_rgb(14_14_18/.4)]">
                      Explore <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
