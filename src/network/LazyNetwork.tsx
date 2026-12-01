'use client'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import type { ProjectNetwork as PN } from './ProjectNetwork'

type Props = ComponentProps<typeof PN>

// The placeholder matches the canvas size, so nothing shifts when it arrives.
const Placeholder = () => <div aria-hidden className="h-[min(64vh,600px)] w-full rounded-[18px] bg-ink max-lg:aspect-[4/3] max-lg:h-auto" />

const Network = dynamic<Props>(() => import('./ProjectNetwork').then((m) => m.ProjectNetwork), { ssr: false, loading: Placeholder })

/**
 * On the home page the network loads after first paint (keeps first-load JS in budget), and only
 * once it is near the viewport. The home page carries a phone copy and a desktop copy; the one
 * hidden by the layout (display: none) never intersects, so its layout is never computed.
 */
export function LazyNetwork(props: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') return setNear(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        io.disconnect()
      },
      { rootMargin: '400px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  if (!near) {
    return (
      <div ref={ref}>
        <Placeholder />
      </div>
    )
  }
  return <Network {...props} />
}
