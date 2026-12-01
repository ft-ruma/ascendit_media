import Link from 'next/link'
import { accentBg } from '@/lib/pillars'
import type { Accent, BeatCopy, Product } from '@/lib/types'
import { AppIcon } from '@/os/AppIcon'
import { Price } from '@/os/Price'
import { StartButton } from '@/os/StartButton'
import { Lines } from '@/lib/lines'
import { DockLift } from './DockLift'

const STAGE: Record<Accent, string> = {
  tangerine: 'from-[#FFE3CF] to-[#FFF4EB]',
  aqua: 'from-[#D6E6FF] to-[#EEF4FF]',
  lilac: 'from-[#E6DEFF] to-[#F5F1FF]',
  lime: 'from-[#EAFBC2] to-[#F7FEE6]',
}

/** Beat 4: a dark app shelf. Each dock icon lifts into a card with a live preview of the app. */
export function Beat4Products({ products, copy }: { products: Product[]; copy: BeatCopy }) {
  return (
    <section aria-labelledby="beat-products" className="relative mx-auto mt-24 max-w-[1536px] px-4 lg:mt-32 lg:px-6">
      <div className="relative overflow-hidden rounded-[32px] bg-ink px-5 pb-6 pt-10 sm:px-8 lg:px-12 lg:pb-12 lg:pt-14">
        {/* soft colour wash behind the shelf */}
        <span aria-hidden className="pointer-events-none absolute -left-24 -top-32 size-[480px] rounded-full bg-aqua/25 blur-[120px]" />
        <span aria-hidden className="pointer-events-none absolute -right-24 top-10 size-[420px] rounded-full bg-lilac/25 blur-[120px]" />
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/.07)_1px,transparent_1px)] [background-size:22px_22px]" />

        <div className="relative mb-10 grid gap-6 lg:mb-14 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div className="grid gap-3">
            <p className="eyebrow !text-white/55">
              <span className="tabular-nums">04</span> · {copy.eyebrow}
            </p>
            <h2 id="beat-products" className="display text-[44px] text-white sm:text-[56px] lg:text-[80px]">
              <Lines text={copy.title} />
            </h2>
          </div>
          <div className="grid gap-4 lg:justify-items-end lg:text-right">
            {copy.intro && <p className="max-w-[44ch] text-[17px] leading-relaxed text-white/75">{copy.intro}</p>}
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {['Monthly plans', 'Set up for you', 'Local support'].map((t) => (
                <span key={t} className="rounded-pill border border-white/15 bg-white/5 px-3 py-1 font-mono text-[12px] text-white/80">{t}</span>
              ))}
            </div>
          </div>
        </div>

        <ul className="relative grid gap-5 lg:grid-cols-3">
          {products.map((p, i) => {
            const plan = p.plans[0]
            return (
              <li key={p.slug}>
                <DockLift glyph={p.glyph} accent={p.accent} index={i}>
                  <div className={`relative aspect-[16/10] overflow-hidden border-b border-hairline bg-gradient-to-br ${STAGE[p.accent]} p-5`}>
                    <span className="absolute left-4 top-3 font-mono text-[12px] text-ink/50">{p.slug}.app</span>
                    <span className="absolute right-4 top-3 inline-flex items-center gap-1.5 font-mono text-[11px] text-ink/60">
                      <span className="relative flex size-2">
                        <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-60 ${accentBg[p.accent]}`} />
                        <span className={`relative inline-flex size-2 rounded-full ${accentBg[p.accent]}`} />
                      </span>
                      live
                    </span>
                    <div className="grid size-full place-items-center pt-4">
                      <Preview slug={p.slug} accent={p.accent} />
                    </div>
                  </div>
                  <div className="grid gap-4 p-6">
                    <div className="flex items-center gap-3">
                      <AppIcon glyph={p.glyph} accent={p.accent} className="size-11 text-[13px]" />
                      <div className="grid">
                        <h3 className="text-[22px] font-semibold leading-tight tracking-tight text-ink">
                          <Link href={`/products/${p.slug}`} className="hover:underline underline-offset-4">{p.name}</Link>
                        </h3>
                        {plan && (
                          <p className="text-[13px] text-graphite">
                            from <Price lkr={plan.LKR} usd={plan.USD} className="font-semibold text-ink" suffix=" / month" />
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-[15.5px] leading-snug text-ink/80">{p.pitch}</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {p.features.slice(0, 3).map((f) => (
                        <li key={f.title} className="rounded-pill border border-hairline bg-paper px-2.5 py-1 text-[13px] text-ink">{f.title}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <StartButton source={`home-product-${p.slug}`} product={p.slug as never} className="btn-aqua h-10 px-5 text-[14px]">Book a demo</StartButton>
                      <Link href={`/products/${p.slug}`} className="btn-ghost h-10 px-5 text-[14px]">Plans & FAQ</Link>
                    </div>
                  </div>
                </DockLift>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** A tiny, static picture of each app doing its job. */
function Preview({ slug, accent }: { slug: string; accent: Accent }) {
  if (slug.includes('pos')) {
    const lines = [['Ceylon tea 400g', '1,280'], ['Red rice 5kg', '2,100'], ['Kithul treacle', '1,450']]
    return (
      <div className="relative w-[78%] rotate-[-2deg] rounded-xl border border-hairline bg-window p-3.5 font-mono text-[11px] text-ink shadow-window">
        <p className="mb-1.5 flex justify-between text-graphite"><span>Till 01</span><span>9:41</span></p>
        {lines.map(([n, v]) => (
          <p key={n} className="flex justify-between gap-2 border-b border-dashed border-hairline py-1"><span className="truncate">{n}</span><span>{v}</span></p>
        ))}
        <p className="mt-2 flex justify-between text-[13px] font-semibold"><span>Total</span><span>LKR 4,830</span></p>
        <span className="absolute -right-3 -top-3 rotate-[8deg] rounded-pill border border-ink/10 bg-lime px-2 py-0.5 text-[11px] font-semibold shadow-window">Paid ✓</span>
      </div>
    )
  }
  if (slug.includes('crm')) {
    const cols = [
      { t: 'New', n: ['Perera Hardware', 'Lanka Bakes'] },
      { t: 'Quoted', n: ['Hill Tea Co.'] },
      { t: 'Won', n: ['City Pharmacy', 'Fresh Mart'] },
    ]
    return (
      <div className="grid w-[90%] grid-cols-3 gap-2">
        {cols.map((c) => (
          <div key={c.t} className="rounded-xl border border-hairline bg-window/80 p-2 shadow-[0_6px_16px_-10px_rgb(14_14_18/.35)]">
            <p className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase text-graphite">
              {c.t}<span className="rounded-pill bg-paper px-1.5">{c.n.length}</span>
            </p>
            {c.n.map((n) => (
              <p key={n} className={`mb-1 truncate rounded-md border border-hairline px-1.5 py-1 text-[10.5px] text-ink ${c.t === 'Won' ? 'bg-lime/50' : 'bg-window'}`}>{n}</p>
            ))}
          </div>
        ))}
      </div>
    )
  }
  const slots = [['09:00', 'Dr. Silva · Check-up'], ['09:30', 'Dr. Fernando · Dental'], ['10:15', 'Dr. Silva · Follow-up']]
  return (
    <div className="w-[80%] rounded-xl border border-hairline bg-window p-3 shadow-window">
      <p className="mb-2 flex items-center justify-between text-[12px] font-semibold text-ink">
        Today <span className="font-mono text-[10.5px] font-normal text-graphite">12 booked</span>
      </p>
      {slots.map(([t, n], k) => (
        <p key={t} className="mb-1 flex items-center gap-2 rounded-md bg-paper px-2 py-1 text-[11px] text-ink">
          <span className="font-mono text-graphite">{t}</span>
          <span className={`h-3.5 w-1 rounded-full ${k === 0 ? accentBg[accent] : 'bg-ink/15'}`} />
          <span className="truncate">{n}</span>
        </p>
      ))}
    </div>
  )
}
