'use client'
import { m } from 'motion/react'
import type { ReactNode } from 'react'

/** Fades and lifts its children in once, when they scroll into view. */
export function Reveal({ children, delay = 0, className = '', y = 28 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ type: 'spring', stiffness: 160, damping: 22, delay }}
    >
      {children}
    </m.div>
  )
}
