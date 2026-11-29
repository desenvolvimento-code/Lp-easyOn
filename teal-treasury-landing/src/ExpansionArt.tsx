import { memo, useId } from "react"

type GradientStop = [offset: number, tone: string, opacity?: number]

function GradientStops({ stops }: { stops: GradientStop[] }) {
  return stops.map(([offset, tone, opacity]) => (
    <stop key={offset} offset={offset} stopColor={"var(--eo-" + tone + ")"} stopOpacity={opacity} />
  ))
}

const segments = [
  { title: "Primeira compra", x: 236, y: 47, width: 190, members: 2, trace: "M178 130C210 130 201 72 236 72" },
  { title: "Recorrentes", x: 338, y: 122, width: 178, members: 3, trace: "M183 145H338" },
  { title: "VIP", x: 241, y: 202, width: 151, members: 2, trace: "M174 164C212 164 205 226 241 226" },
]

export function CrmArt() {
  const id = useId()
  return (
    <svg viewBox="0 0 540 288" focusable="false" aria-hidden="true">
      <defs>
        <radialGradient id={id + "-hub"} cy=".35" r=".72">
          <stop stopColor="var(--eo-surface-interactive)" />
          <stop offset="1" stopColor="var(--eo-bg)" />
        </radialGradient>
        <linearGradient id={id + "-glass"} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--eo-surface-interactive)" />
          <stop offset="1" stopColor="var(--eo-bg-secondary)" />
        </linearGradient>
        <symbol id={id + "-avatar"} viewBox="0 0 24 24">
          <circle cx="12" cy="8.4" r="3.1" />
          <path d="M5.6 18.5c.7-2.9 3-4.6 6.4-4.6s5.7 1.7 6.4 4.6" />
        </symbol>
      </defs>

      <g className="expansion-orbit">
        <circle cx="125" cy="145" r="81" />
        <circle cx="125" cy="145" r="67" strokeDasharray="2 7" />
        <path d="M45 145a80 80 0 0 1 80-80m0 160a80 80 0 0 0 80-80" />
        <circle cx="45" cy="145" r="3" className="expansion-coordinate" />
        <circle cx="125" cy="65" r="3" className="expansion-coordinate" />
        <circle cx="205" cy="145" r="3" className="expansion-coordinate" />
        <circle cx="125" cy="225" r="3" className="expansion-coordinate" />
      </g>
      <g className="expansion-crm-traces">
        {segments.map(segment => (
          <path key={segment.title} d={segment.trace} pathLength="100" strokeDasharray="100" data-crm-trace />
        ))}
      </g>

      <g data-crm-hub>
        <circle cx="125" cy="145" r="53" fill={"url(#" + id + "-hub)"} className="expansion-hub-surface" />
        <circle cx="125" cy="145" r="43" className="expansion-hub-inset" />
        <g className="expansion-hub-icon">
          <path d="M106 150c0-4 2.5-6.7 6.8-7.4m31.2 7.4c0-4-2.5-6.7-6.8-7.4M111.5 138.1a4 4 0 0 1 0-7.9m27 7.9a4 4 0 0 0 0-7.9" />
          <use href={"#" + id + "-avatar"} x="109" y="130" width="32" height="32" />
        </g>
        <text x="125" y="179" textAnchor="middle" className="expansion-hub-label">Clientes</text>
      </g>

      {segments.map(segment => (
        <g key={segment.title}>
          <g data-crm-group>
            <rect x={segment.x} y={segment.y} width={segment.width} height="49" rx="16" fill={"url(#" + id + "-glass)"} className="expansion-segment-surface" />
            <text x={segment.x + 13} y={segment.y + 29} className="expansion-segment-label">{segment.title}</text>
          </g>
          {Array.from({ length: segment.members }, (_, index) => {
            const x = segment.x + segment.width - 19 - (segment.members - index - 1) * 20
            const y = segment.y + 24.5
            return (
              <g key={index} data-crm-member data-x={x} data-y={y} className="expansion-segment-member">
                <circle cx={x} cy={y} r="9.25" />
                <use href={"#" + id + "-avatar"} x={x - 7} y={y - 7} width="14" height="14" />
              </g>
            )
          })}
        </g>
      ))}

      <g data-crm-channels>
        <rect x="31" y="242" width="199" height="31" rx="11" fill={"url(#" + id + "-glass)"} className="expansion-segment-surface" />
        <path d="M120 249v17M44 253h14v9H44zm0 0 7 5 7-5m77 8 1.5-3a5 5 0 0 1 2.4-7.1 5 5 0 0 1 6.9 5.6 5 5 0 0 1-6.6 4.4z" className="expansion-channel-icons" />
        <text x="64" y="262" className="expansion-channel-label">E-mail</text>
        <text x="151" y="262" className="expansion-channel-label">WhatsApp</text>
      </g>
    </svg>
  )
}

const centerX = 270
const erpLayers = [
  { key: "stock", width: 113, depth: 50, height: 24, y: 186, label: "Estoque", labelPath: "M381 188l40 24h64", labelX: 485, labelY: 205, align: "end" },
  { key: "products", width: 98, depth: 43, height: 23, y: 135, label: "Produtos", labelPath: "M176 137l-41-18H53", labelX: 53, labelY: 111, align: "start" },
  { key: "fiscal", width: 81, depth: 36, height: 21, y: 84, label: "Notas fiscais", labelPath: "M344 84l49-21h92", labelX: 485, labelY: 55, align: "end" },
] as const

function ErpLayer({ layer, id }: { layer: typeof erpLayers[number]; id: string }) {
  const { y, width, depth, height, key } = layer
  const left = centerX - width
  const right = centerX + width
  const front = y + depth
  const upperPlane = [centerX + "," + (y - depth), right + "," + y, centerX + "," + front, left + "," + y].join(" ")
  const frontEdge = "M" + left + " " + y + "L" + centerX + " " + front + " " + right + " " + y
  return (
    <g data-erp-layer>
      <ellipse className="expansion-erp-contact" cx={centerX} cy={y + height + 31} rx={width * .96} ry={depth * .64} fill={"url(#" + id + "-contact)"} />
      <g data-tier={key}>
        <polygon className="expansion-erp-left" fill={"url(#" + id + "-shade)"} points={left + "," + y + " " + centerX + "," + front + " " + centerX + "," + (front + height) + " " + left + "," + (y + height)} />
        <polygon className="expansion-erp-right" fill={"url(#" + id + "-metal)"} points={centerX + "," + front + " " + right + "," + y + " " + right + "," + (y + height) + " " + centerX + "," + (front + height)} />
        <polygon className="expansion-erp-top" fill={"url(#" + id + "-top-" + key + ")"} points={upperPlane} />
        <path className="expansion-erp-gloss" d={"M" + upperPlane + "Z"} fill={"url(#" + id + "-gloss)"} />
        <path className="expansion-erp-edge" d={frontEdge} stroke={"url(#" + id + "-edge)"} />
        <path className="expansion-erp-undercut" d={frontEdge} transform={"translate(0 " + (height - 3) + ")"} />
        <path className="expansion-erp-bevel" d={"M" + (left + 13) + " " + (y + 3) + "L" + centerX + " " + (front - 4) + " " + (right - 13) + " " + (y + 3)} />
        <path className="expansion-erp-slots" d={"M" + (centerX + 16) + " " + (front + 7) + "l" + (width - 30) + " " + (14 - depth)} />
        {key === "stock" && <g className="expansion-erp-detail">
          <path d="M165 201l18 8m5 2 18 8m5 2 18 8m5 2 18 8m78-22 15-7m6-3 15-7" />
          <path d="M260 219l11-5 11 5-11 5Z" />
        </g>}
        {key === "products" && <g className="expansion-erp-detail">
          <path d="M181 147v8m8-4v8m8-5v8m12-3v8m8-5v8m13-2v8m8-5v8" />
          <path d="m254 161 17-8 17 8-17 8z" />
        </g>}
        {key === "fiscal" && <g className="expansion-erp-document">
          <path d="m255 63 47 21-25 12-48-21z" />
          <path d="m246 88 32 14 26-12m-58-16 26 12m-20-15 16 7m1 12 14-7" />
        </g>}
      </g>
    </g>
  )
}

export const ErpArt = memo(function ErpArt() {
  const id = useId()
  return (
    <svg viewBox="0 0 540 288" focusable="false" aria-hidden="true">
      <defs>
        <radialGradient id={id + "-floor"} cx=".5" cy=".5" r=".5">
          <GradientStops stops={[[0, "highlight"], [1, "highlight", 0]]} />
        </radialGradient>
        <radialGradient id={id + "-contact"}>
          <GradientStops stops={[[.23, "bg", .94], [.64, "bg", .64], [1, "bg", 0]]} />
        </radialGradient>
        <linearGradient id={id + "-top-stock"} x1=".1" y1="0" x2=".88" y2="1">
          <GradientStops stops={[[0, "glow-a"], [.48, "surface-interactive"], [1, "bg-secondary"]]} />
        </linearGradient>
        <linearGradient id={id + "-top-products"} x1=".23" y1="0" x2=".72" y2="1">
          <GradientStops stops={[[0, "glow-a"], [.47, "surface-interactive"], [.77, "surface"], [1, "glow-a"]]} />
        </linearGradient>
        <linearGradient id={id + "-top-fiscal"} x1=".17" y1="0" x2=".84" y2="1">
          <GradientStops stops={[[0, "text-on-glass", .43], [.43, "glow-a", .82], [1, "surface", .93]]} />
        </linearGradient>
        <radialGradient id={id + "-gloss"} cx=".29" cy=".12" r=".9">
          <GradientStops stops={[[0, "silver", .36], [.49, "silver", .12], [1, "silver", 0]]} />
        </radialGradient>
        <linearGradient id={id + "-shade"} x1="0" y1="0" x2=".54" y2="1">
          <GradientStops stops={[[0, "surface-interactive"], [.62, "surface"], [1, "bg"]]} />
        </linearGradient>
        <linearGradient id={id + "-metal"} x1=".2" y1="1" x2=".85" y2="0">
          <GradientStops stops={[[0, "bg"], [.59, "surface"], [1, "glow-a"]]} />
        </linearGradient>
        <linearGradient id={id + "-edge"}>
          <GradientStops stops={[[0, "silver", .12], [.53, "silver", .7], [.89, "silver", .4], [1, "silver", .1]]} />
        </linearGradient>
      </defs>
      <ellipse cx="270" cy="235" rx="191" ry="49" fill={"url(#" + id + "-floor)"} />
      <g className="expansion-erp-floor">
        <path d="M91 220 270 138l179 82-179 66Zm32 12 179-83m-139 97 179-82m-139 97 179-83m-139 97 179-82M123 205l179 69m-139-88 179 73m-139-91 179 77m-139-95 179 80" />
        <path d="M270 150v125M89 220h362" strokeDasharray="2 5" />
      </g>
      {erpLayers.map(layer => <ErpLayer key={layer.key} layer={layer} id={id} />)}
      {erpLayers.map(layer => (
        <g key={layer.key} data-erp-callout={layer.key} className="expansion-erp-callout">
          <path d={layer.labelPath} pathLength="100" strokeDasharray="100" />
          <circle cx={layer.labelX} cy={layer.labelY + 8} r="2.1" />
          <text x={layer.labelX} y={layer.labelY} textAnchor={layer.align}>{layer.label}</text>
        </g>
      ))}
    </svg>
  )
})
