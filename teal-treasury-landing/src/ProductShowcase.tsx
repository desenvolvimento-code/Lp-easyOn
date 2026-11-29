import { createContext, useContext, useId, useLayoutEffect, useRef, useState } from "react"
import type { ReactNode, RefObject } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import "./product-showcase.css"

const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 })
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })
const percent = new Intl.NumberFormat("pt-BR", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })
const metrics = [
  { label: "Valor dos pedidos", value: 138341.16, format: currency },
  { label: "Pedidos faturados", value: 371, format: integer },
  { label: "Ticket médio", value: 344.68, format: currency },
] as const
const steps = [
  { title: "Início de sessão", control: "Sessão", volume: 12001 },
  { title: "Produto", control: "Produto", volume: 6220 },
  { title: "Carrinho", control: "Carrinho", volume: 1386 },
  { title: "Checkout", control: "Checkout", volume: 653 },
  { title: "Compra", control: "Compra", volume: 443 },
].map((step, index, journey) => {
  const previous = journey[index - 1]
  return {
    ...step,
    advance: previous ? step.volume / previous.volume : 1,
  }
})
const sessions = steps[0].volume
const purchases = steps[steps.length - 1].volume
const ringPercent = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 })
const JourneySelection = createContext<[number, (index: number) => void] | null>(null)

export function JourneySelectionProvider({ children }: { children: ReactNode }) {
  // The template mounts a desktop and an inline version of the same visual.
  const selection = useState(2)
  return <JourneySelection.Provider value={selection}>{children}</JourneySelection.Provider>
}
const salesLine = "M4 91 C29 83 49 59 77 58 S122 67 147 61 S181 34 211 37 S241 50 267 42 S313 16 356 14"

type TimelineSetup = (timeline: gsap.core.Timeline, select: gsap.utils.SelectorFunc) => (() => void)[]

// Desktop and inline visuals are separate instances in the template. Only
// the instance used by the current layout needs a scroll animation.
function useSceneTimeline(ref: RefObject<HTMLDivElement | null>, index: number, setup: TimelineSetup) {
  useLayoutEffect(() => {
    const scene = ref.current
    const inline = scene?.closest(".ttl-feat-inline")
    const copy = scene?.closest(".ttl-feat-grid")?.querySelector(`[data-feat="${index}"]`)
    const trigger = inline || copy
    if (!scene || !trigger) return

    gsap.registerPlugin(ScrollTrigger)
    const viewport = inline ? "(max-width: 900px)" : "(width > 900px)"
    const media = gsap.matchMedia()
    media.add(`${viewport} and (prefers-reduced-motion: no-preference)`, () => {
      const timeline = gsap.timeline({
        defaults: { ease: "power1.out" },
        scrollTrigger: inline ? {
          trigger,
          start: "top 88%",
          end: "bottom top",
          toggleActions: "play complete play pause",
        } : { trigger, start: "top 57%", end: "center 51%", scrub: .22 },
      })
      if (inline) timeline.timeScale(1.9)
      const restore = setup(timeline, gsap.utils.selector(scene))
      return () => restore.forEach(reset => reset())
    }, scene)
    return () => media.revert()
  }, [ref, index, setup])
}

function AnimatedValue({ value, format }: { value: number; format: Intl.NumberFormat }) {
  const final = format.format(value)
  return <>
    <span className="showcase-sr">{final}</span>
    <span aria-hidden="true" data-showcase-value={value} data-currency={format === currency || undefined}>{final}</span>
  </>
}

function count(timeline: gsap.core.Timeline, target: HTMLElement, at: number) {
  const value = Number(target.dataset.showcaseValue)
  const format = target.dataset.currency ? currency : integer
  const state = { value: 0 }
  const render = () => { target.textContent = format.format(state.value) }
  render()
  timeline.to(state, { value, duration: .55, onUpdate: render }, at)
  return () => { target.textContent = format.format(value) }
}

function drawFlow(
  timeline: gsap.core.Timeline,
  path: SVGPathElement,
  dot: SVGCircleElement,
  at: number,
  duration: number,
) {
  const length = path.getTotalLength()
  const position = { fraction: 0 }
  const render = () => {
    const point = path.getPointAtLength(length * position.fraction)
    dot.setAttribute("cx", String(point.x))
    dot.setAttribute("cy", String(point.y))
  }
  const x = dot.getAttribute("cx")!
  const y = dot.getAttribute("cy")!
  timeline.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration, ease: "none" }, at)
    .to(position, { fraction: 1, duration, ease: "none", onUpdate: render }, at)
    .fromTo(dot, { opacity: 0 }, { opacity: 1, duration: .12 }, at)
  return () => { dot.setAttribute("cx", x); dot.setAttribute("cy", y) }
}

function salesMotion(timeline: gsap.core.Timeline, select: gsap.utils.SelectorFunc) {
  const values = select<HTMLElement>("[data-showcase-value]")
  timeline.from(".showcase-sales-panel", { y: 30, rotateX: 12, scale: .96, opacity: .35, duration: .56 }, 0)
    .from(".showcase-sales-total", { y: 12, opacity: .2, duration: .36 }, .23)
    .from(".showcase-sales-kpi", { y: 20, scale: .92, opacity: 0, duration: .42, stagger: .18 }, .48)
    .from(".showcase-sales-area", { opacity: 0, duration: .6 }, 1.04)
  const restore = values.map((value, index) => count(timeline, value, [.22, .58, .76][index]))
  restore.push(drawFlow(timeline, select<SVGPathElement>(".showcase-sales-line")[0], select<SVGCircleElement>(".showcase-sales-dot")[0], .88, .96))
  return restore
}

function ShowcaseHeader({ title }: { title: string }) {
  return <header className="showcase-heading">
    <h4>{title}</h4>
    <span>Dados ilustrativos</span>
  </header>
}

export function SalesScene() {
  const scene = useRef<HTMLDivElement>(null)
  const fill = useId()
  useSceneTimeline(scene, 0, salesMotion)
  return <div className="ttl-scene showcase-scene showcase-sales" ref={scene} data-showcase="sales">
    <div className="showcase-sales-composition">
      <div className="showcase-sales-panel glass-surface">
        <ShowcaseHeader title="Indicadores de vendas" />
        <div className="showcase-sales-total">
          <span>{metrics[0].label}</span>
          <strong><AnimatedValue {...metrics[0]} /></strong>
        </div>
        <figure className="showcase-sales-chart">
          <figcaption>Evolução das vendas</figcaption>
          <svg viewBox="0 0 360 102" role="img" aria-label="Curva ilustrativa de evolução das vendas, sem escala monetária">
            <defs>
              <linearGradient id={fill} x2="0%" y2="100%"><stop stopColor="currentColor" stopOpacity=".26" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient>
            </defs>
            <path className="showcase-sales-grid" d="M4 18H356M4 44H356M4 70H356M4 96H356" />
            <path className="showcase-sales-area" d={salesLine + " L356 96 H4 Z"} fill={`url(#${fill})`} />
            <path className="showcase-sales-line" d={salesLine} />
            <circle className="showcase-sales-dot" cx="356" cy="14" r="3" />
          </svg>
        </figure>
      </div>
      <div className="showcase-sales-metrics">
        {metrics.slice(1).map(metric => <div className="showcase-sales-kpi glass-floating-card" key={metric.label}>
          <span className="showcase-kpi-label">{metric.label}</span>
          <strong><AnimatedValue {...metric} /></strong>
        </div>)}
      </div>
    </div>
  </div>
}

function journeyMotion(timeline: gsap.core.Timeline, select: gsap.utils.SelectorFunc) {
  const rows = select<HTMLElement>(".showcase-journey-step")
  const values = select<HTMLElement>("[data-showcase-value]")
  const restore = rows.map((row, index) => {
    const at = index * .38
    timeline.from(row, { y: 8, opacity: .12, duration: .38 }, at)
    return count(timeline, values[index], at + .08)
  })
  timeline.from(".showcase-journey-detail", { opacity: .25, y: 8, duration: .38 }, 1.6)
    .from(".showcase-gauge", { opacity: .3, scale: .94, duration: .34 }, 1.69)
    .from(".showcase-journey-controls, .showcase-conversion", { opacity: .3, y: 5, duration: .28, stagger: .09 }, 1.83)
  return restore
}

function JourneyDetail({ id, index }: { id: string; index: number }) {
  const step = steps[index]
  const volume = useRef<HTMLElement>(null)
  const rate = useRef<HTMLElement>(null)
  const arc = useRef<SVGCircleElement>(null)
  // Keep the painted values across interruptions so every tween starts where the last one stopped.
  const initial = useRef(step).current
  const displayed = useRef({ volume: initial.volume, advance: initial.advance })
  useLayoutEffect(() => {
    const display = displayed.current
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const render = () => {
      if (volume.current) volume.current.textContent = integer.format(display.volume)
      if (rate.current) rate.current.textContent = ringPercent.format(display.advance)
      arc.current?.setAttribute("stroke-dashoffset", String(100 * (1 - display.advance)))
    }
    const settle = () => {
      display.volume = step.volume
      display.advance = step.advance
      render()
    }
    const visible = Boolean(volume.current?.getClientRects().length)
    const tween = visible && !preference.matches && (display.volume !== step.volume || display.advance !== step.advance)
      ? gsap.to(display, { volume: step.volume, advance: step.advance, duration: .5, ease: "power2.out", onUpdate: render })
      : null
    if (!tween) settle()
    const respectMotion = () => {
      if (preference.matches) {
        tween?.kill()
        settle()
      }
    }
    preference.addEventListener("change", respectMotion)
    return () => {
      tween?.kill()
      preference.removeEventListener("change", respectMotion)
    }
  }, [step])

  return <div className="showcase-journey-detail" id={id}>
    <div className="showcase-step-detail">
      <h5>{step.title}</h5>
      <strong className="showcase-detail-volume">
        <span className="showcase-sr">{integer.format(step.volume)}</span>
        <span ref={volume} aria-hidden="true">{integer.format(initial.volume)}</span>
      </strong>
      <span className="showcase-detail-caption">Usuários nesta etapa</span>
    </div>
    <div className="showcase-gauge">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="showcase-gauge-track" cx="50" cy="50" r="43" />
        <circle className="showcase-gauge-arc" ref={arc} cx="50" cy="50" r="43" pathLength="100"
          strokeDasharray="100" strokeDashoffset={100 * (1 - initial.advance)} transform="rotate(-90 50 50)" />
      </svg>
      <div className="showcase-gauge-label">
        <strong>
          <span className="showcase-sr">{ringPercent.format(step.advance)}</span>
          <span ref={rate} aria-hidden="true">{ringPercent.format(initial.advance)}</span>
        </strong>
        <span>{index === 0 ? "Entrada" : "Avanço"}</span>
      </div>
    </div>
  </div>
}

export function JourneyScene() {
  const scene = useRef<HTMLDivElement>(null)
  const id = useId()
  const [selected, setSelected] = useContext(JourneySelection)!
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? selected
  const select = (index: number) => {
    setSelected(index)
    setHovered(null)
  }
  useSceneTimeline(scene, 2, journeyMotion)

  return <div className="ttl-scene showcase-scene showcase-journey" ref={scene} data-showcase="journey">
    <div className="showcase-journey-panel glass-surface">
      <ShowcaseHeader title="Da visita à compra" />
      <ol className="showcase-journey-steps">
        {steps.map((step, index) =>
          <li key={step.title} className="showcase-journey-step" data-active={active === index}>
            <button type="button" aria-pressed={selected === index} aria-controls={id + "-detail"}
              onPointerEnter={event => {
                if (event.pointerType !== "touch" && window.matchMedia("(width > 900px)").matches) setHovered(index)
              }}
              onPointerLeave={() => setHovered(null)}
              onClick={() => select(index)}>
              <span>{step.title}</span>
              <strong><AnimatedValue value={step.volume} format={integer} /></strong>
            </button>
          </li>
        )}
      </ol>
      <JourneyDetail id={id + "-detail"} index={active} />
      <div className="showcase-journey-controls" role="group" aria-label="Selecionar etapa da jornada">
        {steps.map((step, index) => <button type="button" key={step.title}
          aria-pressed={selected === index} aria-controls={id + "-detail"} onClick={() => select(index)}>
          {step.control}
        </button>)}
      </div>
      <div className="showcase-conversion">
        <span>Conversão total</span>
        <strong>{percent.format(purchases / sessions)}</strong>
      </div>
    </div>
  </div>
}
