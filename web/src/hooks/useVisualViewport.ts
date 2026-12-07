import { useEffect, type RefObject } from 'react'

/**
 * Mirrors the visible part of the page (the "visual viewport") into two CSS
 * variables on `ref`: --vv-top and --vv-height.
 *
 * Why: when a phone's on-screen keyboard opens, browsers shrink only the
 * visual viewport. A full-screen `position: fixed` element keeps its full
 * height, so the browser scrolls the page up to show the focused input and
 * the top of the element ends up off-screen. Sizing the element from these
 * variables keeps its header in view and sits its input right above the
 * keyboard. CSS decides where the variables are used (the phone sheet only).
 *
 * `onChange` runs after each update (e.g. to keep a list scrolled down).
 */
export function useVisualViewport(ref: RefObject<HTMLElement | null>, active: boolean, onChange?: () => void) {
  useEffect(() => {
    const viewport = window.visualViewport
    const el = ref.current
    if (!active || !viewport || !el) return

    const update = () => {
      el.style.setProperty('--vv-top', `${viewport.offsetTop}px`)
      el.style.setProperty('--vv-height', `${viewport.height}px`)
      onChange?.()
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [ref, active, onChange])
}
