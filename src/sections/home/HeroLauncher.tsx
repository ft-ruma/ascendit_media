import Link from 'next/link'
import type { Accent } from '@/lib/types'

const TAB: Record<Accent, string> = { lilac: 'fill-lilac', tangerine: 'fill-tangerine', aqua: 'fill-aqua', lime: 'fill-lime' }
const GLOW: Record<Accent, string> = {
  aqua: 'group-hover:shadow-[0_14px_30px_-14px_rgb(46_123_255/.65)]',
  lilac: 'group-hover:shadow-[0_14px_30px_-14px_rgb(185_166_255/.9)]',
  lime: 'group-hover:shadow-[0_14px_30px_-14px_rgb(140_190_40/.8)]',
  tangerine: 'group-hover:shadow-[0_14px_30px_-14px_rgb(255_138_61/.8)]',
}

type Item = { href: string; label: string; hint: string; accent: Accent }

/** Hero quick-launch: the three desktop folders, centred as one glassy bar. */
export function HeroLauncher({ items, className = '' }: { items: Item[]; className?: string }) {
  return (
    <nav aria-label="Quick open" className={`flex flex-col items-center gap-2.5 ${className}`}>
      <p className="eyebrow text-[11px]">Quick open</p>
      <ul className="flex items-stretch gap-1.5 rounded-[22px] border border-hairline bg-window/75 p-1.5 shadow-window backdrop-blur-md">
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              className="group flex items-center gap-3 rounded-[16px] py-2.5 pl-3 pr-5 transition hover:bg-paper focus-visible:bg-paper"
            >
              <span className={`grid size-12 place-items-center rounded-[14px] border border-hairline bg-paper transition group-hover:-translate-y-0.5 group-hover:bg-window ${GLOW[it.accent]}`}>
                <svg viewBox="0 0 64 52" className="h-7 w-8" aria-hidden>
                  <path d="M4 10a4 4 0 0 1 4-4h16l5 5h27a4 4 0 0 1 4 4v3H4z" className={TAB[it.accent]} />
                  <rect x="4" y="15" width="56" height="33" rx="5" className="fill-white stroke-ink/15" />
                  <rect x="4" y="15" width="56" height="10" rx="5" className="fill-paper" />
                </svg>
              </span>
              <span className="grid text-left leading-tight">
                <span className="text-[15px] font-semibold tracking-tight text-ink">{it.label}</span>
                <span className="text-[12.5px] text-graphite">{it.hint}</span>
              </span>
              <span aria-hidden className="ml-1 text-graphite transition group-hover:translate-x-0.5 group-hover:text-ink">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
