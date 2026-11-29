import { useId, useLayoutEffect, useRef, useState } from "react"
import type { PointerEvent as ReactPointerEvent, RefObject } from "react"
import { gsap } from "gsap"
import "./hero-demos.css"

const integer = new Intl.NumberFormat("pt-BR")
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
const invoicedTotal = 371
const points = [
  { day: "19/11", value: 316.8 },
  { day: "20/11", value: 329.4 },
  { day: "21/11", value: 326.1 },
  { day: "22/11", value: 341.5 },
  { day: "23/11", value: 350.2 },
  { day: "24/11", value: 338.9 },
  { day: "25/11", value: 344.68 },
].map((point, index) => ({ ...point, x: 5 + 42 * index, y: Math.round(52 - (point.value - 316.8) * 1.25) }))
const lastPoint = points[points.length - 1]
const width = 262
const height = 64
const trend = "M" + points.map(({ x, y }) => `${x},${y}`).join(" L")

// The template owns the outer entrance and scroll transforms. Each card owns
// a single, finite sequence and runs it only while that card can be seen.
function useCardAnimation(cardRef: RefObject<HTMLElement | null>, create: () => {
  timeline: gsap.core.Timeline
  restore: () => void
}) {
  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || !("IntersectionObserver" in window)) return

    const media = gsap.matchMedia()
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const { timeline, restore } = create()
      const floating = card.closest(".ttl-float")
      const device = card.closest(".ttl-device-wrap")
      let inView = false
      let hovered = false
      const sync = () => {
        const entranceReady = [floating, device].every(node => !node || Number(getComputedStyle(node).opacity) >= .96)
        const shouldPlay = inView && !document.hidden && !hovered && !card.contains(document.activeElement)
        if (shouldPlay && entranceReady) timeline.play()
        else timeline.pause()
        return shouldPlay && !entranceReady
      }

      // Intersection alone cannot detect the template's opacity animation.
      const awaitEntrance = gsap.delayedCall(.1, function checkEntrance() {
        if (sync()) awaitEntrance.restart(true)
      }).pause()
      const update = () => {
        if (sync()) awaitEntrance.restart(true)
        else awaitEntrance.pause()
      }
      const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= .2
        update()
      }, { threshold: .2 })
      observer.observe(card)

      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return
        if (!hovered) {
          hovered = true
          update()
        }
        const { left, top, width, height } = card.getBoundingClientRect()
        card.style.setProperty("--hero-reflect-x", `${(event.clientX - left) / width * 100}%`)
        card.style.setProperty("--hero-reflect-y", `${(event.clientY - top) / height * 100}%`)
      }
      const leave = () => { hovered = false; update() }
      const blur = (event: FocusEvent) => {
        if (!card.contains(event.relatedTarget as Node | null)) {
          // focusout can fire before the browser updates activeElement.
          syncFocus.restart(true)
        }
      }
      const syncFocus = gsap.delayedCall(0, update).pause()
      card.addEventListener("pointermove", move)
      card.addEventListener("pointerleave", leave)
      card.addEventListener("focusin", update)
      card.addEventListener("focusout", blur)
      document.addEventListener("visibilitychange", update)

      return () => {
        observer.disconnect()
        timeline.kill()
        restore()
        awaitEntrance.kill()
        syncFocus.kill()
        card.removeEventListener("pointermove", move)
        card.removeEventListener("pointerleave", leave)
        card.removeEventListener("focusin", update)
        card.removeEventListener("focusout", blur)
        document.removeEventListener("visibilitychange", update)
        card.style.removeProperty("--hero-reflect-x")
        card.style.removeProperty("--hero-reflect-y")
      }
    }, card)
    return () => media.revert()
  }, [cardRef, create])
}

function CardHeader({ id, children }: { id: string; children: string }) {
  return <header className="hero-demo-header">
    <h3 id={id}>{children}</h3>
    <span className="hero-demo-label"><i aria-hidden="true" /> Demonstração</span>
  </header>
}

export function OrdersDemo() {
  const id = useId()
  const card = useRef<HTMLElement>(null)
  const total = useRef<HTMLSpanElement>(null)
  const status = useRef<HTMLSpanElement>(null)
  const create = useRef(() => {
    const value = { count: 368 }
    const render = () => { total.current!.textContent = integer.format(Math.round(value.count)) }
    const timeline = gsap.timeline({ paused: true })
    const setStatus = (complete: boolean) => {
      card.current!.dataset.complete = String(complete)
      status.current!.textContent = complete ? "Faturado" : "Em processamento"
    }
    render()
    setStatus(false)
    timeline
      .to(value, { count: invoicedTotal - 1, duration: .85, ease: "power2.out", onUpdate: render }, .16)
      .fromTo(".hero-demo-event", { opacity: .5, y: 4 }, { opacity: 1, y: 0, duration: .42 }, .26)
      .fromTo(".hero-demo-track span", { scaleX: .15 }, { scaleX: .7, duration: 1.2, ease: "power1.inOut" }, .2)
      .to(".hero-demo-track span", { scaleX: 1, duration: .46, ease: "power2.out" }, 1.52)
      .call(() => setStatus(true))
      .to(value, { count: invoicedTotal, duration: .32, onUpdate: render })
    return {
      timeline,
      restore: () => {
        if (total.current) total.current.textContent = integer.format(invoicedTotal)
        if (card.current && status.current) setStatus(true)
      },
    }
  }).current
  useCardAnimation(card, create)

  return <article className="hero-demo hero-demo-orders glass-floating-card" ref={card} aria-labelledby={id} data-complete="true">
    <CardHeader id={id}>Fluxo de pedidos</CardHeader>
    <p className="hero-demo-sr">{invoicedTotal} pedidos faturados no exemplo. O pedido demonstrativo passou de em processamento a faturado.</p>
    <div aria-hidden="true">
      <div className="hero-demo-metric"><span ref={total}>{invoicedTotal}</span><small>Pedidos faturados</small></div>
      <div className="hero-demo-event">
        <span className="hero-demo-event-icon">
          <svg viewBox="0 0 16 16" fill="none">
            <path className="hero-demo-pending" d="M5 8h.01M8 8h.01M11 8h.01" strokeWidth="2" />
            <path className="hero-demo-check" d="m4.5 8.2 2.2 2.2 4.8-5" strokeWidth="1.5" />
          </svg>
        </span>
        <span>Pedido de exemplo</span>
        <span className="hero-demo-status" ref={status}>Faturado</span>
      </div>
      <div className="hero-demo-track"><span /></div>
    </div>
  </article>
}

export function AverageTicketDemo() {
  const id = useId()
  const gradient = useId()
  const card = useRef<HTMLElement>(null)
  const amount = useRef<HTMLSpanElement>(null)
  const line = useRef<SVGPathElement>(null)
  const travelingDot = useRef<SVGCircleElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const create = useRef(() => {
    const value = { amount: points[0].value }
    const progress = { position: 0 }
    const path = line.current!
    const dot = travelingDot.current!
    const length = path.getTotalLength()
    const moveDot = () => {
      const { x, y } = progress.position === 1 ? lastPoint : path.getPointAtLength(length * progress.position)
      dot.setAttribute("cx", String(x))
      dot.setAttribute("cy", String(y))
    }
    amount.current!.textContent = money.format(value.amount)
    moveDot()
    const timeline = gsap.timeline({ paused: true })
      .to(value, {
        amount: lastPoint.value, duration: 1.18, ease: "power2.out",
        onUpdate: () => { amount.current!.textContent = money.format(value.amount) },
      }, .52)
      .fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.out" }, .65)
      .to(progress, { position: 1, duration: 1.4, ease: "power2.out", onUpdate: moveDot }, .65)
      .fromTo(".hero-demo-area", { opacity: 0 }, { opacity: 1, duration: .9 }, 1.05)
    return {
      timeline,
      restore: () => {
        if (amount.current) amount.current.textContent = money.format(lastPoint.value)
        progress.position = 1
        moveDot()
      },
    }
  }).current
  useCardAnimation(card, create)

  const point = active === null ? null : points[active]
  const inspect = (event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width * width
    const index = Math.round((x - points[0].x) / (points[1].x - points[0].x))
    setActive(Math.max(0, Math.min(points.length - 1, index)))
  }

  return <article className="hero-demo hero-demo-ticket glass-floating-card" ref={card} aria-labelledby={id}>
    <CardHeader id={id}>Ticket médio</CardHeader>
    <div className="hero-demo-metric">
      <span className="hero-demo-sr">{money.format(lastPoint.value)}</span>
      <span ref={amount} aria-hidden="true">{money.format(lastPoint.value)}</span>
      <small>19 a 25 nov.</small>
    </div>
    <div className="hero-demo-chart" role="group" tabIndex={0} aria-label="Série diária demonstrativa do ticket médio"
      aria-describedby={id + "-chart"}
      onPointerMove={event => { if (event.pointerType !== "touch") inspect(event) }}
      onPointerUp={event => { if (event.pointerType === "touch") inspect(event) }}
      onPointerLeave={event => {
        if (event.pointerType !== "touch" && document.activeElement !== event.currentTarget) setActive(null)
      }}
      onFocus={() => setActive(current => current ?? points.length - 1)}
      onBlur={() => setActive(null)}
      onKeyDown={event => {
        if (event.key === "Escape") { setActive(null); return }
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
        event.preventDefault()
        const step = event.key === "ArrowLeft" ? -1 : 1
        setActive(current => Math.min(points.length - 1, Math.max(0, (current ?? points.length - 1) + step)))
      }}>
      <p className="hero-demo-sr" id={id + "-chart"}>
        {points.map(({ day, value }) => `${day}: ${money.format(value)}`).join(". ")}. Use as setas para explorar o gráfico.
      </p>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <defs><linearGradient id={gradient} x2="0%" y2="100%"><stop stopColor="currentColor" stopOpacity=".23" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
        <path className="hero-demo-grid" d="M5 15H257 M5 36H257 M5 57H257" />
        <path className="hero-demo-area" d={`${trend} L${lastPoint.x},64 L5,64 Z`} fill={`url(#${gradient})`} />
        <path className="hero-demo-trend" d={trend} ref={line} />
        <circle className="hero-demo-dot" r="3" cx={lastPoint.x} cy={lastPoint.y} ref={travelingDot} />
        {point && <>
          <path className="hero-demo-inspected-trend" d={trend} />
          <path className="hero-demo-guide" d={`M${point.x},${point.y} V62`} />
          <circle className="hero-demo-point" r="4" cx={point.x} cy={point.y} />
        </>}
      </svg>
      {point && <span className="hero-demo-tooltip" aria-hidden="true"
        style={{ left: `clamp(52px, ${point.x / width * 100}%, calc(100% - 52px))` }}>
        <span>{point.day}</span> {money.format(point.value)}
      </span>}
    </div>
  </article>
}
