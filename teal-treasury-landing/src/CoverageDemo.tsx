import { useId, useLayoutEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import "./coverage-demo.css"

const samples = [
  { label: "Visão geral", context: "Todos os pedidos do período.", matched: 344, unmatched: 59 },
  { label: "Por dispositivo", context: "Recorte de pedidos em celulares.", matched: 197, unmatched: 43 },
  { label: "Por origem", context: "Recorte de pedidos de busca orgânica.", matched: 107, unmatched: 13 },
].map(sample => ({
  ...sample,
  coverage: Math.round(100 * sample.matched / (sample.matched + sample.unmatched)),
}))
const initial = samples[0]
const integer = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 })
const percentage = (value: number) => integer.format(value) + "%"
type Sample = typeof initial

export function CoverageDemo() {
  const id = useId()
  const [sample, setSample] = useState(initial)
  const card = useRef<HTMLElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const coverage = useRef<HTMLSpanElement>(null)
  const matched = useRef<HTMLElement>(null)
  const unmatched = useRef<HTMLElement>(null)
  const latest = useRef(initial)
  const select = useRef<(sample: Sample) => void>(() => {})

  useLayoutEffect(() => {
    const panel = card.current
    const arc = ring.current
    const percent = coverage.current
    const found = matched.current
    const missing = unmatched.current
    if (!panel || !arc || !percent || !found || !missing) return

    const displayed = { coverage: initial.coverage, matched: initial.matched, unmatched: initial.unmatched }
    // Only the visual counters update per frame. The accessible summary uses the selected sample.
    const render = () => {
      arc.setAttribute("stroke-dashoffset", String(100 - displayed.coverage))
      percent.textContent = percentage(displayed.coverage)
      found.textContent = integer.format(displayed.matched)
      missing.textContent = integer.format(displayed.unmatched)
    }
    const setValues = ({ coverage, matched, unmatched }: typeof displayed) => {
      Object.assign(displayed, { coverage, matched, unmatched })
      render()
    }

    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
    }, ({ conditions }) => {
      if (!conditions?.motion) {
        setValues(latest.current)
        select.current = setValues
        return
      }

      let entered = false
      let tween: gsap.core.Tween | undefined
      let entrance: gsap.core.Tween | undefined
      const animate = ({ coverage, matched, unmatched }: Sample, duration: number) => {
        tween?.kill()
        tween = gsap.to(displayed, { coverage, matched, unmatched, duration, ease: "power2.out", onUpdate: render })
      }
      const enter = () => {
        if (entered) return
        entered = true
        entrance = gsap.from(panel, { y: 8, opacity: .68, duration: .45, ease: "power2.out" })
        animate(latest.current, .8)
      }
      setValues({ coverage: 0, matched: 0, unmatched: 0 })
      const trigger = ScrollTrigger.create({ trigger: panel, start: "top 78%", once: true, onEnter: enter })
      select.current = next => {
        if (entered) animate(next, .48)
        else enter()
      }
      return () => {
        trigger.kill()
        tween?.kill()
        entrance?.kill()
        setValues(latest.current)
      }
    })
    return () => media.revert()
  }, [])

  function changeSample(next: Sample) {
    latest.current = next
    setSample(next)
    select.current(next)
  }

  return (
    <div className="coverage-demo-wrap">
      <section className="coverage-demo" ref={card} aria-labelledby={id + "-title"}>
        <header className="coverage-demo-heading">
          <div className="coverage-demo-title">
            <h4 id={id + "-title"}>Cobertura do cruzamento</h4>
            <span>Dados demonstrativos</span>
          </div>
          <p>Pedidos da VTEX cruzados com compras no GA4.</p>
        </header>

        <fieldset className="coverage-demo-segments" aria-controls={id + "-reading"}>
          <legend className="coverage-demo-sr">Recorte da conciliação</legend>
          {samples.map(view => (
            <label key={view.label}>
              <input className="coverage-demo-sr" type="radio" name={id} checked={view === sample} onChange={() => changeSample(view)} />
              <span>{view.label}</span>
            </label>
          ))}
        </fieldset>

        <div id={id + "-reading"}>
          <div className="coverage-demo-reading" aria-hidden="true">
            <div className="coverage-demo-gauge">
              <svg viewBox="0 0 128 128" aria-hidden="true">
                <defs>
                  <linearGradient id={id + "-arc"} x2="1" y2="1">
                    <stop stopColor="#fafafa" />
                    <stop offset="1" stopColor="#a1a1aa" />
                  </linearGradient>
                </defs>
                <circle className="coverage-demo-track" cx="64" cy="64" r="55" />
                <circle
                  className="coverage-demo-arc" ref={ring} cx="64" cy="64" r="55" pathLength="100"
                  stroke={`url(#${id}-arc)`} strokeDasharray="100" strokeDashoffset={100 - initial.coverage}
                  transform="rotate(-90 64 64)"
                />
              </svg>
              <div className="coverage-demo-score">
                <span ref={coverage}>{percentage(initial.coverage)}</span>
                <small>de cobertura</small>
              </div>
            </div>
            <dl className="coverage-demo-metrics">
              <div><dt>Identificados no GA4</dt><dd ref={matched}>{integer.format(initial.matched)}</dd></div>
              <div><dt>Sem correspondência</dt><dd ref={unmatched}>{integer.format(initial.unmatched)}</dd></div>
            </dl>
          </div>
          <p className="coverage-demo-context" aria-hidden="true">{sample.context}</p>
          <p className="coverage-demo-sr" role="status">
            {sample.context} {percentage(sample.coverage)} de cobertura. {integer.format(sample.matched)} identificados no GA4 e {integer.format(sample.unmatched)} sem correspondência.
          </p>
        </div>

        <details className="coverage-demo-details">
          <summary>
            Ver conciliação
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m4.5 6 3.5 3.5L11.5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="coverage-demo-examples">
            <p>O ID do pedido VTEX é comparado ao <code>transaction_id</code> do GA4.</p>
            <dl>
              <div><dt>VTEX <code>DEMO-1042</code></dt><dd>GA4 <code>DEMO-1042</code></dd></div>
              <div><dt>VTEX <code>DEMO-1087</code></dt><dd>Sem correspondência</dd></div>
            </dl>
          </div>
        </details>
      </section>
    </div>
  )
}
