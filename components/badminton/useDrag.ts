'use client'

import { useEffect, useRef, useState } from 'react'
import type { Side } from '@/lib/badminton/court'

export type Target = { spot: [Side, number] } | { bench: string }
interface Drag { id: string; x: number; y: number; over: Target | null }

const SLOP = 8 // px a finger may wobble before it counts as moving
const HOLD = 250 // ms

// Dragging people with a finger or mouse. Drop targets are marked in the DOM:
// data-spot="a0" inside the court, data-bench="<player id>" elsewhere.
export function useDrag(courtRef: React.RefObject<HTMLElement | null>, onDrop: (id: string, target: Target) => void) {
  const [drag, setDrag] = useState<Drag | null>(null)
  const dragging = useRef(false)
  const moved = useRef(false) // the last press was a drag, so its click isn't a tap
  const stop = useRef(() => {})
  const drop = useRef(onDrop)
  useEffect(() => { drop.current = onDrop })

  useEffect(() => {
    // Keeps the page still while dragging. Has to be there before the touch
    // starts, or Safari ignores it.
    const hold = (e: TouchEvent) => { if (dragging.current) e.preventDefault() }
    document.addEventListener('touchmove', hold, { passive: false })
    return () => {
      document.removeEventListener('touchmove', hold)
      stop.current()
    }
  }, [])

  // Anywhere on court counts as the nearest spot, so aiming is easy.
  function targetAt(x: number, y: number, id: string): Target | null {
    const court = courtRef.current
    const area = court?.getBoundingClientRect()
    if (court && area && x >= area.left && x <= area.right && y >= area.top && y <= area.bottom) {
      let best: { key: string; far: number } | null = null
      for (const el of court.querySelectorAll<HTMLElement>('[data-spot]')) {
        const r = el.getBoundingClientRect()
        const far = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2)
        if (!best || far < best.far) best = { key: el.dataset.spot!, far }
      }
      return best && { spot: [best.key[0] as Side, Number(best.key[1])] }
    }
    const bench = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-bench]')?.dataset.bench
    return bench && bench !== id ? { bench } : null
  }

  function press(e: React.PointerEvent, id: string, holdFirst: boolean) {
    if (e.button !== 0 || !e.isPrimary) return
    stop.current()
    moved.current = false
    const { clientX: x0, clientY: y0, pointerId } = e
    const start = (x: number, y: number) => {
      dragging.current = moved.current = true
      setDrag({ id, x, y, over: targetAt(x, y, id) })
    }
    const timer = holdFirst ? setTimeout(() => start(x0, y0), HOLD) : undefined

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      if (!dragging.current && Math.hypot(ev.clientX - x0, ev.clientY - y0) < SLOP) return
      if (!dragging.current && holdFirst) return stop.current() // scrolling
      start(ev.clientX, ev.clientY)
    }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      const target = dragging.current ? targetAt(ev.clientX, ev.clientY, id) : null
      stop.current()
      if (target) drop.current(id, target)
    }
    const cancel = (ev: PointerEvent) => { if (ev.pointerId === pointerId) stop.current() }

    stop.current = () => {
      clearTimeout(timer)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      dragging.current = false
      setDrag(null)
      stop.current = () => {}
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
  }

  // Props for something draggable. In a list that scrolls, a finger has to
  // rest on it first.
  const grip = (id: string, inList = false) => ({
    onPointerDown: (e: React.PointerEvent) => press(e, id, inList && e.pointerType === 'touch'),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(), // long press on Android
  })

  // Keyboard clicks (detail 0) are never the end of a drag.
  const wasDrag = (e: React.MouseEvent) => moved.current && e.detail > 0

  return { drag, grip, wasDrag }
}
