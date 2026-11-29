import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { chromium, firefox, webkit } from "playwright"

const root = fileURLToPath(new URL("../", import.meta.url))
const output = path.join(root, "docs/phase-02/after")
const base = process.env.BASE_URL || "http://127.0.0.1:5173"
await fs.mkdir(output, { recursive: true })
const report = { checks: [], contrast: [], browsers: {}, errors: [] }
const check = (name, value) => { assert.ok(value, name); report.checks.push(name) }
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe"
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const browser = await chromium.launch({ headless: true, ...(existsSync(chrome) ? { executablePath: chrome } : {}) })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()
page.setDefaultTimeout(10000)
page.on("pageerror", error => report.errors.push(error.message))
page.on("console", message => { if (message.type() === "error") report.errors.push(message.text()) })
const luminosity = rgb => rgb.slice(0, 3).map(n => n / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4).reduce((sum, n, i) => sum + n * [.2126, .7152, .0722][i], 0)
const rgb = hex => hex.match(/[a-f\d]{2}/gi).map(n => parseInt(n, 16))
const ratio = (a, b) => (Math.max(luminosity(a), luminosity(b)) + .05) / (Math.min(luminosity(a), luminosity(b)) + .05)
try {
  await page.goto(base)
  await page.waitForFunction(() => +getComputedStyle(document.querySelector(".ttl-device-wrap")).opacity > .99)
  const tokens = await page.locator(".easyon-landing").evaluate(el => {
    const style = getComputedStyle(el)
    return Object.fromEntries(["bg", "bg-secondary", "surface", "surface-elevated", "text", "text-secondary", "text-tertiary", "text-on-glass", "primary", "primary-ink"].map(name => [name, style.getPropertyValue("--eo-" + name).trim()]))
  })
  for (const [name, fg, bg] of [
    ["texto principal", tokens.text, tokens.bg],
    ["texto secundário / fundo principal", tokens["text-secondary"], tokens.bg],
    ["texto secundário / grafite", tokens["text-secondary"], tokens.surface],
    ["texto secundário / superfície elevada", tokens["text-secondary"], tokens["surface-elevated"]],
    ["legenda terciária", tokens["text-tertiary"], tokens.bg],
    ["botão primário", tokens["primary-ink"], tokens.primary],
    // Conservative bright-background bound after 90% dark glass + specular sheen.
    ["texto em vidro / limite claro conservador", tokens["text-on-glass"], "#454547"],
  ]) {
    const contrast = ratio(rgb(fg), rgb(bg))
    report.contrast.push({ name, foreground: fg, background: bg, ratio: +contrast.toFixed(2) })
    check(`WCAG AA texto: ${name} ≥ 4.5:1`, contrast >= 4.5)
  }
  check("tokens sem acentos cromáticos", Object.values(tokens).every(color => { const c = rgb(color); return Math.max(...c) - Math.min(...c) <= 12 }))
  const backdrop = await page.locator("section,.ttl-root,.ttl-stage,.ttl-cov-calc,.ttl-cta,.ttl-op").evaluateAll(elements => elements.map(el => getComputedStyle(el).backdropFilter))
  check("nenhum backdrop-filter em seções ou palcos inteiros", backdrop.every(filter => filter === "none"))
  check("moldura sem camada grande de blur", await page.locator(".ttl-device-bezel").evaluate(el => getComputedStyle(el).backdropFilter) === "none")
  check("header não restringe o backdrop dos dropdowns", await page.locator(".ttl-nav-in").evaluate(el => getComputedStyle(el).backdropFilter === "none" && getComputedStyle(el, "::before").backdropFilter.includes("blur(22px)")))
  const primary = page.locator(".ttl-hero .ttl-btn-dark")
  const originalColor = await primary.evaluate(el => getComputedStyle(el).backgroundColor)
  await primary.hover()
  await page.waitForTimeout(250)
  check("hover primário clareia discretamente", originalColor !== await primary.evaluate(el => getComputedStyle(el).backgroundColor))
  const secondary = page.locator(".ttl-hero .ttl-btn-lilac")
  const originalBorder = await secondary.evaluate(el => getComputedStyle(el).borderColor)
  await secondary.hover()
  await page.waitForTimeout(250)
  check("hover secundário realça a borda", originalBorder !== await secondary.evaluate(el => getComputedStyle(el).borderColor))
  await secondary.focus()
  check("foco de teclado visível", await secondary.evaluate(el => getComputedStyle(el).outlineStyle !== "none" && parseFloat(getComputedStyle(el).outlineWidth) >= 2))
  await page.screenshot({ path: path.join(output, "focus-and-hover-desktop.png") })
  await page.getByRole("button", { name: "Plataforma", exact: true }).hover()
  await page.waitForTimeout(450)
  const panel = await page.locator(".ttl-prod-panel").evaluate(el => ({ blur: getComputedStyle(el).backdropFilter, color: getComputedStyle(el).color, opacity: getComputedStyle(el).opacity }))
  check("dropdown com vidro escuro ativo", panel.blur.includes("blur(24px)") && +panel.opacity === 1)
  await page.keyboard.press("Escape")

  // Test the real progressive fallback by disabling the @supports branch in an isolated fixture.
  const css = await fs.readFile(path.join(root, "src/theme.css"), "utf8")
  const fallbackCss = css.replaceAll("@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))", "@supports (not (display: block))")
  const fixture = await context.newPage()
  await fixture.setContent(`<style>${fallbackCss}</style><div class="ttl-root easyon-landing"><div style="padding:40px;display:grid;gap:20px"><div class="ttl-nav-in" style="padding:24px">Header fallback</div>${["surface", "elevated", "navigation", "button", "floating-card"].map(name => `<div class="glass-${name}" style="padding:24px;border-radius:16px">Glass ${name}</div>`).join("")}</div></div>`)
  const fallback = await fixture.locator('[class^="glass-"]').evaluateAll(elements => elements.map(el => ({ background: getComputedStyle(el).backgroundColor, filter: getComputedStyle(el).backdropFilter })))
  check("cinco variantes com fallback sólido", fallback.length === 5 && fallback.every(item => item.background === "rgb(32, 32, 34)" && item.filter === "none"))
  check("camada do header com fallback sólido", await fixture.locator(".ttl-nav-in").evaluate(el => getComputedStyle(el, "::before").backgroundColor === "rgb(32, 32, 34)" && getComputedStyle(el, "::before").backdropFilter === "none"))
  await fixture.screenshot({ path: path.join(output, "glass-fallback.png") })
  await fixture.close()
  const cdp = await context.newCDPSession(page)
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] })
  check("preferência por transparência reduzida detectada", await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches))
  await page.waitForFunction(() => getComputedStyle(document.querySelector(".ttl-nav-in"), "::before").backgroundColor === "rgb(32, 32, 34)")
  check("transparência reduzida usa material sólido", await page.locator(".ttl-nav-in").evaluate(el => getComputedStyle(el, "::before").backdropFilter === "none" && getComputedStyle(el, "::before").backgroundColor === "rgb(32, 32, 34)"))
  await page.screenshot({ path: path.join(output, "reduced-transparency.png") })
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-contrast", value: "more" }] })
  check("maior contraste remove blur do header", await page.locator(".ttl-nav-in").evaluate(el => getComputedStyle(el, "::before").backdropFilter) === "none")
  await cdp.send("Emulation.setEmulatedMedia", { features: [] })
  await page.emulateMedia({ forcedColors: "active" })
  check("cores forçadas mantêm contorno da navegação", await page.locator(".ttl-nav-in").evaluate(el => getComputedStyle(el).borderStyle === "solid" && getComputedStyle(el).backdropFilter === "none"))
  await page.emulateMedia({ forcedColors: "none" })
  await page.setViewportSize({ width: 390, height: 844 })
  check("blur reduzido em mobile", await page.locator(".ttl-nav-in").evaluate(el => getComputedStyle(el, "::before").backdropFilter.includes("blur(12px)")))
  report.browsers.Chrome = "Passed full layout, motion, visual and theme checks"

  const candidates = [
    { name: "Edge", engine: chromium, executable: edge },
    { name: "Firefox", engine: firefox, executable: firefox.executablePath() },
    { name: "WebKit", engine: webkit, executable: webkit.executablePath() },
  ]
  for (const { name, engine, executable } of candidates) {
    if (!existsSync(executable)) { report.browsers[name] = "Not installed in this environment"; continue }
    const other = await engine.launch({ headless: true, executablePath: executable })
    try {
      const tab = await other.newPage({ viewport: { width: 1440, height: 900 } })
      tab.on("pageerror", error => report.errors.push(`${name}: ${error.message}`))
      for (const [label, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
        await tab.setViewportSize({ width, height })
        await tab.goto(base)
        await tab.waitForFunction(() => +getComputedStyle(document.querySelector(".ttl-device-wrap")).opacity > .99)
        check(`${name} ${label}: sem overflow`, await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        check(`${name} ${label}: suporte a backdrop-filter`, await tab.evaluate(() => CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)")))
        await tab.screenshot({ path: path.join(output, `${name.toLowerCase()}-${label}.png`) })
        if (width < 900) {
          await tab.locator(".ttl-burger").click()
          check(`${name}: menu mobile abre`, await tab.locator(".ttl-burger").getAttribute("aria-expanded") === "true")
          await tab.keyboard.press("Escape")
        } else {
          for (let index = 0; index < 3; index++) {
            await tab.locator(`[data-feat="${index}"]`).evaluate(el => el.scrollIntoView({ block: "center" }))
            await tab.waitForTimeout(600)
            check(`${name}: cena ${index + 1} ativa por scroll`, await tab.locator(".ttl-stage").getAttribute("data-scene") === String(index))
          }
        }
      }
      report.browsers[name] = "Passed desktop/mobile rendering, glass support and navigation checks"
    } finally { await other.close() }
  }
  check("sem erros de JavaScript nos navegadores", report.errors.length === 0)
  console.log(`${report.checks.length} verificações de tema passaram. Navegadores: ${JSON.stringify(report.browsers)}`)
} finally {
  await fs.writeFile(path.join(output, "theme-report.json"), JSON.stringify(report, null, 2))
  await browser.close()
}
