import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { CrmArt, ErpArt } from "./ExpansionArt"
import "./product-expansion.css"
import "./crm-art.css"

const crm = {
  name: "CRM",
  title: "Cada cliente tem uma história.",
  description: "Entenda quem está chegando, quem volta a comprar e com quem vale retomar a conversa.",
  views: [
    { key: "clients", label: "Clientes", description: "Base de clientes com exemplos de primeira compra e recorrência." },
    { key: "segments", label: "Segmentação", description: "Grupos de primeira compra, recorrentes, VIP e reativação." },
    { key: "channels", label: "Canais", description: "Prévias de campanhas por e-mail e filas de atendimento no WhatsApp." },
  ],
}

const erp = {
  name: "ERP",
  title: "A operação em uma só visão.",
  description: "Acompanhe o catálogo, os saldos por filial e a situação dos documentos fiscais.",
  views: [
    { key: "products", label: "Produtos", description: "Catálogo por SKU, com variações de cor e tamanho." },
    { key: "stock", label: "Estoque", description: "Saldos por filial e filtros para localizar rupturas de estoque." },
    { key: "fiscal", label: "Notas fiscais", description: "Lista demonstrativa de documentos e situações fiscais." },
  ],
}

function crmAssembly(timeline: gsap.core.Timeline, q: gsap.utils.SelectorFunc, distance: number) {
  timeline
    .from(q("[data-crm-hub]"), { scale: .82, opacity: .4, svgOrigin: "125 145", duration: .7 }, 0)
    .fromTo(q("[data-crm-trace]"), { strokeDashoffset: 100 }, { strokeDashoffset: 0, stagger: .1, duration: .65 }, .17)
    .from(q("[data-crm-group]"), { x: -16 * distance, opacity: 0, stagger: .1, duration: .48 }, .43)
    .from(q("[data-crm-member]"), {
      x: (_index, node: SVGElement) => (125 - Number(node.dataset.x)) * distance,
      y: (_index, node: SVGElement) => (145 - Number(node.dataset.y)) * distance,
      opacity: .12,
      stagger: .045,
      duration: .8,
    }, .18)
    .from(q("[data-crm-channels]"), { y: 10 * distance, opacity: 0, duration: .45 }, .86)
}

function erpAssembly(timeline: gsap.core.Timeline, q: gsap.utils.SelectorFunc, distance: number) {
  timeline
    .from(q("[data-erp-layer]"), {
      x: index => [44, -38, 26][index] * distance,
      y: index => [29, -25, -58][index] * distance,
      opacity: .06,
      stagger: .2,
      duration: .82,
      ease: "power2.inOut",
    }, 0)
    .fromTo(q("[data-erp-callout] path"), { strokeDashoffset: 100 }, { strokeDashoffset: 0, stagger: .11, duration: .46 }, .68)
    .from(q("[data-erp-callout] text, [data-erp-callout] circle"), { opacity: 0, stagger: .055, duration: .32 }, .85)
}

function ExpansionModule({ content, kind }: { content: typeof crm; kind: "crm" | "erp" }) {
  const id = useId()
  const stage = useRef<HTMLElement>(null)
  const [selected, setSelected] = useState(1)
  const view = content.views[selected]

  useLayoutEffect(() => {
    const art = stage.current
    if (!art) return
    gsap.registerPlugin(ScrollTrigger)
    const media = gsap.matchMedia()
    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      compact: "(max-width: 900px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return
      const timeline = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } })
      const q = gsap.utils.selector(art)
      const distance = conditions.compact ? .55 : .91
      const assemble = kind === "crm" ? crmAssembly : erpAssembly
      assemble(timeline, q, distance)
      if (conditions.compact) timeline.timeScale(1.25)

      const sync = (trigger: ScrollTrigger) => {
        if (trigger.isActive) timeline.play()
        else timeline.pause()
      }
      const trigger = ScrollTrigger.create({
        trigger: art,
        start: "top 88%",
        end: "bottom top",
        onToggle: sync,
        onRefresh: sync,
      })

      return () => { trigger.kill(); timeline.kill() }
    }, art)
    return () => media.revert()
  }, [kind])

  return (
    <article className="expansion-module" data-module={kind} aria-labelledby={id + "-title"}>
      <header className="expansion-module-header">
        <div className="expansion-module-meta">
          <span>{content.name}</span>
          <span>Em desenvolvimento</span>
        </div>
        <h3 id={id + "-title"}>{content.title}</h3>
        <p>{content.description}</p>
      </header>

      <figure className="expansion-visual" data-focus={view.key} ref={stage}>
        <figcaption>Prévia conceitual</figcaption>
        {kind === "crm" ? <CrmArt /> : <ErpArt />}
      </figure>

      <div className="expansion-controls">
        <fieldset className="expansion-choices" aria-controls={id + "-reading"} style={kind === "erp" ? { "--selection": selected } as CSSProperties : undefined}>
          <legend className="expansion-sr">Conheça as áreas de {content.name}</legend>
          {content.views.map((option, index) => (
            <label key={option.key}>
              <input className="expansion-sr" type="radio" name={id} checked={index === selected} onChange={() => setSelected(index)} />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="expansion-reading" id={id + "-reading"}>
          {content.views.map((option, index) => (
            <p key={option.key} aria-hidden="true" data-active={index === selected || undefined}>{option.description}</p>
          ))}
          <p className="expansion-sr" role="status">{view.description}</p>
        </div>
      </div>
    </article>
  )
}

export function ProductExpansion() {
  useEffect(() => {
    // The section mounts in React after the browser first looks for the URL fragment.
    if (location.hash !== "#resources") return
    let frame = 0
    const align = () => {
      frame = requestAnimationFrame(() => {
        if (location.hash === "#resources")
          document.getElementById("resources")?.scrollIntoView({ block: "start" })
      })
    }
    if (document.readyState === "complete") align()
    else window.addEventListener("load", align, { once: true })
    return () => {
      window.removeEventListener("load", align)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="easyon-expansion">
      <header className="expansion-intro" data-ttl-rise>
        <div>
          <p className="expansion-eyebrow">O futuro do easyOn</p>
          <h2>Muito além dos dados.</h2>
        </div>
        <p>Os próximos módulos do easyOn aproximam o relacionamento com clientes e a gestão da operação da inteligência que você já acompanha.</p>
      </header>
      <div className="expansion-grid">
        <ExpansionModule content={crm} kind="crm" />
        <ExpansionModule content={erp} kind="erp" />
      </div>
    </div>
  )
}
