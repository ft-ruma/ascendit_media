'use client'
import { m } from 'motion/react'
import { accentBg } from '@/lib/pillars'
import type { Accent } from '@/lib/types'
import type { ReactNode } from 'react'

type Props = { children: ReactNode; accent?: Accent; rotate?: number; className?: string }

/** Seal sticker the user can drag anywhere on the page and drop. */
export function DraggableSeal({ children, accent = 'tangerine', rotate = 10, className = '' }: Props) {
  return (
    <m.span
      drag
      dragMomentum={false}
      whileDrag={{ scale: 1.08 }}
      className={`grid cursor-grab size-24 place-items-center rounded-full border border-ink/15 ${accentBg[accent]} p-3 text-center font-mono text-[11px] font-medium uppercase leading-tight tracking-wide text-ink shadow-window active:cursor-grabbing ${className}`}
      style={{ rotate: `${rotate}deg` }}
    >
      {children}
    </m.span>
  )
}
