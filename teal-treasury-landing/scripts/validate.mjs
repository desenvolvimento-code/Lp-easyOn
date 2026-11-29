import assert from "node:assert/strict"
import fs from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { createHash } from "node:crypto"
import { chromium } from "playwright"
import sharp from "sharp"

const root = fileURLToPath(new URL("../", import.meta.url))
const base = process.env.BASE_URL || "http://127.0.0.1:5173"
const output = path.resolve(root, process.env.VISUAL_OUTPUT || "docs/phase-02/after")
await fs.mkdir(output, { recursive: true })
const executablePath = process.env.PW_BROWSER_PATH || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync)
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) })
const report = { base, authenticated: false, checks: [], viewports: {}, errors: [] }
const baseline = JSON.parse(await fs.readFile(path.join(root, "docs/phase-02/before/manifest.json"), "utf8"))
const check = (name, condition) => { assert.ok(condition, name); report.checks.push(name) }
const replacedCopy = new Set([
  "Jornada de compra · dados ilustrativos",
  "Captura real do protótipo em modo demonstrativo. Os números são ilustrativos.",
  "Por dentro do EasyOnConheça as telas da plataforma",
  "Vendas e indicadores da sua lojaVisão geral",
  "Pedidos e suas situaçõesOperação",
  "Pedidos, origens e campanhasAquisição",
  "O caminho até a compraConversão",
])
try {
  const context = await browser.newContext()
  // The landing must work without contacting the authenticated product or any external service.
  await context.route("**/*", route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort())
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on("pageerror", error => report.errors.push(error.message))
  page.on("console", message => { if (message.type() === "error") report.errors.push(message.text()) })
  for (const size of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "tablet", width: 820, height: 1180 },
    { name: "mobile", width: 390, height: 844 },
    { name: "small-mobile", width: 320, height: 740 },
  ]) {
    await page.setViewportSize(size)
    const response = await page.goto(base)
    check(`${size.name}: HTTP 200`, response.status() === 200)
    await page.locator(".ttl-device-wrap").waitFor({ state: "visible" })
    await page.waitForFunction(() => +getComputedStyle(document.querySelector(".ttl-device-wrap")).opacity > .99)
    await page.waitForTimeout(500)
    const initialTransform = await page.locator(".ttl-device").evaluate(el => getComputedStyle(el).transform)
    await page.screenshot({ path: path.join(output, `final-${size.name}-hero.png`) })
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      navHeight: document.querySelector(".ttl-nav-in").getBoundingClientRect().height,
      page: getComputedStyle(document.querySelector(".ttl-root")).backgroundColor,
      stickyStage: getComputedStyle(document.querySelector(".ttl-stage")).position,
      sections: [...document.querySelectorAll("section[data-sec]")].map(el => el.dataset.sec),
    }))
    report.viewports[size.name] = layout
    check(`${size.name}: sem overflow horizontal`, layout.scrollWidth <= layout.width)
    check(`${size.name}: altura do header responsivo`, layout.navHeight === (size.width <= 900 ? 60 : 64))
    check(`${size.name}: fundo monocromático`, layout.page === "rgb(8, 8, 8)")
    // The preserved entrance animation briefly blurs a scene. Check its settled state.
    const screenshots = "img[src^='/images/easyon/']"
    await page.waitForFunction(selector => [...document.querySelectorAll(selector)].every(image => !image.getClientRects().length || getComputedStyle(image).visibility === "hidden" || getComputedStyle(image).filter === "none"), screenshots)
    check(`${size.name}: screenshots visíveis sem filtros permanentes`, await page.locator(screenshots).evaluateAll(images => images.every(image => !image.getClientRects().length || getComputedStyle(image).visibility === "hidden" || getComputedStyle(image).filter === "none")))
    const logos = await page.locator(".easyon-logo").evaluateAll(images => images.map(image => [image.getAttribute("src"), image.naturalWidth, image.naturalHeight]))
    check(`${size.name}: exportação oficial 6× no header e footer`, logos.length === 2 && logos.every(([src, width, height]) => src === "/brand/easyOn-padded-6x.png" && width === 732 && height === 228))
    if (size.width <= 900) {
      const menu = page.locator(".ttl-burger")
      await menu.click()
      check(`${size.name}: menu abre`, await menu.getAttribute("aria-expanded") === "true")
      await page.waitForFunction(() => +getComputedStyle(document.querySelector(".ttl-sheet")).opacity > .99)
      await page.screenshot({ path: path.join(output, `final-${size.name}-menu.png`) })
      await page.keyboard.press("Escape")
      check(`${size.name}: Escape fecha menu`, await menu.getAttribute("aria-expanded") === "false")
      await menu.click()
      await page.locator(".ttl-sheet").getByRole("link", { name: "Jornada de compra", exact: true }).click()
      await page.waitForTimeout(700)
      check(`${size.name}: link fecha menu`, await menu.getAttribute("aria-expanded") === "false")
    } else {
      await page.getByRole("button", { name: "Plataforma", exact: true }).hover()
      check("desktop: submenu abre ao passar o ponteiro", await page.locator(".ttl-prod-panel").getAttribute("data-open") !== null)
      await page.waitForTimeout(400)
      await page.screenshot({ path: path.join(output, "final-desktop-dropdown.png") })
      await page.keyboard.press("Escape")
      check("desktop: Escape fecha submenu", await page.locator(".ttl-prod-panel").getAttribute("data-open") === null)
      check("desktop: palco mantém position sticky", layout.stickyStage === "sticky")
    }
    for (let i = 0; i < 3; i++) {
      const feature = page.locator(`[data-feat="${i}"]`)
      await feature.evaluate(el => el.scrollIntoView({ block: "center" }))
      await page.waitForTimeout(850)
      if (size.width > 900) {
        check(`desktop: scroll ativa cena ${i + 1}`, await page.locator(".ttl-stage").getAttribute("data-scene") === String(i))
        await page.screenshot({ path: path.join(output, `final-desktop-feature-${i + 1}.png`) })
      } else check(`${size.name}: cena ${i + 1} inline`, await feature.locator(".ttl-feat-inline").isVisible())
    }
    await page.locator(".ttl-device").evaluate(el => el.scrollIntoView({ block: "start" }))
    await page.waitForTimeout(950)
    check(`${size.name}: perspectiva responde ao scroll`, initialTransform !== await page.locator(".ttl-device").evaluate(el => getComputedStyle(el).transform))
    const faq = page.locator(".ttl-faq-list button")
    await faq.nth(0).evaluate(el => el.scrollIntoView({ block: "center" }))
    await faq.nth(0).waitFor({ state: "visible" })
    await faq.nth(0).click()
    check(`${size.name}: FAQ abre resposta`, await faq.nth(0).getAttribute("aria-expanded") === "true")
    await faq.nth(1).click()
    check(`${size.name}: FAQ alterna respostas`, await faq.nth(0).getAttribute("aria-expanded") === "false" && await faq.nth(1).getAttribute("aria-expanded") === "true")
    await faq.nth(1).click()
    await page.locator(".ttl-price-addon button").evaluate(el => el.scrollIntoView({ block: "center" }))
    await page.locator(".ttl-price-addon button").waitFor({ state: "visible" })
    await page.locator(".ttl-price-addon button").click()
    check(`${size.name}: expansão do bloco escuro`, await page.locator(".ttl-price-addon button").getAttribute("aria-expanded") === "true")
    await page.locator(".ttl-price-addon button").click()
    for (let y = 0; y < await page.locator("body").evaluate(el => el.scrollHeight); y += 600) {
      await page.evaluate(y => scrollTo(0, y), y)
      await page.waitForTimeout(90)
    }
    await page.waitForTimeout(1100)
    await page.screenshot({ path: path.join(output, `final-${size.name}-full.png`), fullPage: true })
    check(`${size.name}: nenhuma informação bancária fictícia no DOM`, !/Vaultline|Orchard|FDIC|SIPC|Treasury|Internal transfer|Outgoing wire|made-up company/i.test(await page.locator("body").innerText()))
    check(`${size.name}: nenhum formulário simulado fora do chat`, await page.locator("form:not(.easyon-chat-composer), input[type=email]").count() === 0)
    const contentOutsideDemos = await page.locator("h1,h2,h3,p,a,button").evaluateAll(elements =>
      elements.filter(el => !el.closest(".hero-demo, .showcase-scene, .coverage-demo, .easyon-expansion, .easyon-chat")).map(el => ({
        tag: el.tagName,
        text: el.textContent?.replace(/\s+/g, " ").trim(),
        href: el.getAttribute("href"),
      })),
    )
    const baselineContent = baseline.semantic.filter(el => !replacedCopy.has(el.text))
      .map(el => ({ ...el, text: el.text?.replaceAll("EasyOn", "easyOn") }))
    check(`${size.name}: conteúdo e links preservados com grafia oficial`, JSON.stringify(contentOutsideDemos) === JSON.stringify(baselineContent))
    const expansion = page.locator('[data-sec="resources"]')
    check(`${size.name}: CRM e ERP sinalizados como próximos módulos`, await expansion.getByText("Em desenvolvimento", { exact: true }).count() === 2 && await expansion.getByText("Prévia conceitual", { exact: true }).count() === 2)
    check(`${size.name}: representação original de CRM e ilustração SVG de ERP`,
      await expansion.locator('[data-module="crm"] [data-crm-hub]').count() === 1
      && await expansion.locator('[data-module="crm"] [data-crm-group]').count() === 3
      && await expansion.locator('[data-module="crm"] [data-crm-channels]').count() === 1
      && await expansion.locator('[data-module="erp"] .expansion-visual > svg').count() === 1
      && await expansion.locator("img, .ttl-res-card").count() === 0)
    const invalidLinks = await page.locator("a[href]").evaluateAll(links => links.map(a => a.getAttribute("href")).filter(href => href.startsWith("#") && href !== "#" && !document.querySelector(`[data-sec="${href.slice(1)}"]`)))
    check(`${size.name}: âncoras válidas`, invalidLinks.length === 0)
    check(`${size.name}: CTA aponta para autenticação`, await page.locator('.ttl-cta-row a').first().getAttribute("href") === "https://easyon-painel.vercel.app/auth")
    const assetUrls = await page.locator("img").evaluateAll(images => [...new Set(images.map(img => img.currentSrc || img.src))])
    for (const url of assetUrls) check(`${size.name}: imagem ${new URL(url).pathname}`, (await page.request.get(url)).status() === 200)
  }
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(base)
  await page.getByRole("heading", { level: 1 }).waitFor({ state: "visible" })
  check("movimento reduzido: título visível", await page.getByRole("heading", { level: 1 }).isVisible())
  check("movimento reduzido: dashboard sem perspectiva animada", await page.locator(".ttl-device").evaluate(el => getComputedStyle(el).transform) === "none")
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.screenshot({ path: path.join(output, "final-reduced-motion.png") })
  check("sem erros de console ou JavaScript", report.errors.length === 0)
  for (const [asset, hash] of Object.entries(baseline.assets)) {
    if (asset === "public/brand/favicon.svg") continue // Only its neutral background changed.
    check(`arquivo preservado: ${asset}`, createHash("sha256").update(await fs.readFile(path.join(root, asset))).digest("hex") === hash)
  }
  const officialSvg = await fs.readFile(path.join(root, "public/brand/easyOn.svg"), "utf8")
  const officialPaths = [...officialSvg.matchAll(/<path\s+d="([^"]+)"/g)].map(match => match[1]).reverse()
  const footerPaths = await page.locator(".easyon-footer-wordmark path").evaluateAll(paths => paths.map(path => path.getAttribute("d")))
  check("rodapé usa os traçados do SVG oficial", officialPaths.length === 6 && JSON.stringify(footerPaths) === JSON.stringify(officialPaths))
  const original = path.join(root, "docs/phase-02/before/desktop-hero.png")
  await sharp({ create: { width: 1440, height: 450, channels: 3, background: "white" } }).composite([
    { input: await sharp(original).resize(720, 450).png().toBuffer(), left: 0, top: 0 },
    { input: await sharp(path.join(output, "final-desktop-hero.png")).resize(720, 450).png().toBuffer(), left: 720, top: 0 },
  ]).png().toFile(path.join(output, "comparison-desktop.png"))
  console.log(`${report.checks.length} verificações passaram. Capturas: ${path.relative(root, output)}`)
} finally {
  await fs.writeFile(path.join(output, "report.json"), JSON.stringify(report, null, 2))
  await browser.close()
}
