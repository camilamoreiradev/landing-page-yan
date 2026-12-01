import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'

/** Distância mínima das bordas da tela */
const MARGIN = 8
/** Quanto cada seta do teclado move (Shift + seta move 3×) */
const KEY_STEP = 20

interface Point {
  x: number
  y: number
}

/** Parte de baixo do cabeçalho fixo: o elemento arrastado não pode cobrir os botões dele. */
function headerBottom() {
  return Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0)
}

/** Posição e tamanho na tela. offsetWidth/Height ignoram a animação de entrada (scale). */
function measure(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  return { left: r.left, top: r.top, width: el.offsetWidth || r.width, height: el.offsetHeight || r.height }
}

/** Mantém o retângulo inteiro dentro da tela e abaixo do cabeçalho. */
function clamp(p: Point, size: { width: number; height: number }): Point {
  const maxX = window.innerWidth - size.width - MARGIN
  const maxY = window.innerHeight - size.height - MARGIN
  return {
    x: Math.round(Math.max(MARGIN, Math.min(p.x, maxX))),
    y: Math.round(Math.max(headerBottom() + MARGIN, Math.min(p.y, maxY))),
  }
}

/**
 * Deixa arrastar um elemento position:fixed pela tela, segurando a alça (mouse, dedo ou setas do teclado).
 * Enquanto `active` é false (ex.: o vídeo voltou para o hero) a posição não é aplicada, mas fica guardada.
 */
export function useDragPosition<T extends HTMLElement>(active: boolean) {
  const ref = useRef<T>(null)
  const [pos, setPos] = useState<Point | null>(null)
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ id: number; px: number; py: number; x: number; y: number } | null>(null)

  const origin = (el: HTMLElement): Point => {
    if (pos) return pos
    const box = measure(el)
    return { x: box.left, y: box.top }
  }

  const moveTo = (p: Point) => {
    const el = ref.current
    if (el) setPos(clamp(p, measure(el)))
  }

  // Ao voltar a fixar ou ao mudar o tamanho da tela (ex.: girar o celular), traz de volta para dentro
  const keepInside = useCallback(() => {
    const el = ref.current
    if (!el) return
    setPos((prev) => {
      if (!prev) return prev
      const next = clamp(prev, measure(el))
      return next.x === prev.x && next.y === prev.y ? prev : next
    })
  }, [])

  useLayoutEffect(() => {
    if (!active) return
    keepInside()
    window.addEventListener('resize', keepInside)
    return () => window.removeEventListener('resize', keepInside)
  }, [active, keepInside])

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current
    if (!el || e.button !== 0) return
    const o = origin(el)
    start.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x: o.x, y: o.y }
    // Os próximos movimentos vêm para a alça mesmo se o ponteiro passar por cima do vídeo (iframe)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDragging(true)
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const s = start.current
    if (!s || e.pointerId !== s.id) return
    moveTo({ x: s.x + e.clientX - s.px, y: s.y + e.clientY - s.py })
  }

  const onPointerEnd = (e: PointerEvent<HTMLElement>) => {
    if (!start.current || e.pointerId !== start.current.id) return
    start.current = null
    setDragging(false)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const el = ref.current
    const step = e.shiftKey ? KEY_STEP * 3 : KEY_STEP
    const delta = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] } as const)[
      e.key as 'ArrowLeft'
    ]
    if (!el || !delta) return
    e.preventDefault()
    const o = origin(el)
    moveTo({ x: o.x + delta[0], y: o.y + delta[1] })
  }

  const style: CSSProperties | undefined = active && pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined

  return {
    ref,
    style,
    dragging,
    handleProps: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd, onKeyDown },
  }
}
