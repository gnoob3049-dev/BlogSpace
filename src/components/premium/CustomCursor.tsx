'use client'

import { useEffect, useRef } from 'react'

/**
 * CustomCursor — a frictionless cursor with a small glowing dot and a
 * hollow circle that follows with spring physics. Morphs on hover over
 * clickable elements. Uses mix-blend-mode: difference.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    document.body.classList.add('custom-cursor-active')

    let mouseX = 0
    let mouseY = 0
    let ringX = 0
    let ringY = 0
    let dotX = 0
    let dotY = 0
    let raf = 0

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('a, button, input, textarea, [role="button"], .magnetic, .cursor-hover-target')) {
        dotRef.current?.classList.add('cursor-hover')
        ringRef.current?.classList.add('cursor-hover')
      }
    }

    const onOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('a, button, input, textarea, [role="button"], .magnetic, .cursor-hover-target')) {
        dotRef.current?.classList.remove('cursor-hover')
        ringRef.current?.classList.remove('cursor-hover')
      }
    }

    const animate = () => {
      dotX += (mouseX - dotX) * 0.5
      dotY += (mouseY - dotY) * 0.5
      ringX += (mouseX - ringX) * 0.15
      ringY += (mouseY - ringY) * 0.15

      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`
      }
      raf = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', onMove)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseout', onOut)
    raf = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseout', onOut)
      cancelAnimationFrame(raf)
      document.body.classList.remove('custom-cursor-active')
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  )
}
