import { useEffect, useId, useRef, useState } from "react"
import type { FormEvent, RefObject } from "react"
import "./easyon-chat.css"

const exampleQuestions = [
  "Quanto vendemos?",
  "Quantos pedidos cancelados?",
  "Qual foi o ticket médio?",
  "Quais origens mais venderam?",
  "Quantas sessões tivemos?",
]

const developmentNotice = "O chat está em desenvolvimento. Sua pergunta fica apenas nesta prévia e nenhuma consulta é feita."
const compactViewport = "(max-width: 900px)"

const iconPaths = {
  arrow: "m5 12 7-7 7 7M12 19V5",
  close: "m6 6 12 12M18 6 6 18",
  clear: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6m4-6v6",
}

function ChatIcon({ name }: { name: keyof typeof iconPaths }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={iconPaths[name]} />
  </svg>
}

function ChatMark() {
  return <img className="easyon-chat-mark" src={import.meta.env.BASE_URL + "brand/icon.svg"} alt="" width="20" height="24" />
}

function useClearLandingControls(launcherRef: RefObject<HTMLButtonElement | null>) {
  useEffect(() => {
    const launcher = launcherRef.current
    const landing = launcher?.closest(".easyon-landing")
    if (!launcher || !landing) return

    // Track only the viewport area the launcher occupies, with room for focus rings.
    const compact = window.matchMedia(compactViewport)
    let observer: IntersectionObserver | undefined
    const observe = () => {
      observer?.disconnect()
      const targets = "a[href], button, input, footer, .easyon-capture-caption"
      const touchControls = ", summary, [tabindex='0'], .expansion-choices label, .coverage-demo-segments label, .showcase-journey-detail"
      const controls = landing.querySelectorAll(targets + (compact.matches ? touchControls : ""))
      const bounds = launcher.getBoundingClientRect()
      const margins = [bounds.top, document.documentElement.clientWidth - bounds.right, document.documentElement.clientHeight - bounds.bottom, bounds.left]
      const overlapping = new Set<Element>()
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.boundingClientRect.width && entry.boundingClientRect.height) overlapping.add(entry.target)
          else overlapping.delete(entry.target)
        }
        launcher.toggleAttribute("data-obstructed", overlapping.size > 0)
      }, { rootMargin: margins.map(margin => `${8 - Math.floor(margin)}px`).join(" ") })
      controls.forEach(control => {
        if (control.closest(".easyon-chat") || (compact.matches && control.closest(".ttl-sheet"))) return
        observer?.observe(control)
      })
    }

    observe()
    window.addEventListener("resize", observe)
    return () => {
      observer?.disconnect()
      window.removeEventListener("resize", observe)
    }
  }, [launcherRef])
}

function useChatViewport(dialogRef: RefObject<HTMLDialogElement | null>, open: boolean) {
  useEffect(() => {
    const dialog = dialogRef.current
    const viewport = window.visualViewport
    if (!open || !dialog || !viewport) return

    const syncViewport = () => {
      if (viewport.scale !== 1) return
      const inset = Math.max(0, document.documentElement.clientHeight - viewport.height - viewport.offsetTop)
      dialog.style.setProperty("--ask-viewport-height", `${viewport.height}px`)
      dialog.style.setProperty("--ask-keyboard-inset", `${inset}px`)
      dialog.toggleAttribute("data-short-viewport", window.matchMedia(compactViewport).matches && viewport.height < 480)
    }

    syncViewport()
    viewport.addEventListener("resize", syncViewport)
    viewport.addEventListener("scroll", syncViewport)
    return () => {
      viewport.removeEventListener("resize", syncViewport)
      viewport.removeEventListener("scroll", syncViewport)
      dialog.style.removeProperty("--ask-viewport-height")
      dialog.style.removeProperty("--ask-keyboard-inset")
      dialog.removeAttribute("data-short-viewport")
    }
  }, [dialogRef, open])
}

export function EasyOnChat() {
  const id = useId()
  const launcher = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const history = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const [questions, setQuestions] = useState<string[]>([])
  useClearLandingControls(launcher)
  useChatViewport(dialog, open)

  useEffect(() => {
    if (open && history.current) history.current.scrollTop = history.current.scrollHeight
  }, [open, questions])

  function openChat() {
    const panel = dialog.current
    if (!panel || panel.open) return

    const root = document.documentElement
    root.style.setProperty("--ask-scrollbar-gutter", root.clientWidth < window.innerWidth ? "stable" : "auto")
    panel.showModal()
    closeButton.current?.focus()
    setOpen(true)
  }

  function closeChat() {
    dialog.current?.close()
  }

  function handleClose() {
    setOpen(false)
    document.documentElement.style.removeProperty("--ask-scrollbar-gutter")
    const panel = dialog.current
    if (!panel) return

    // The modal can still be in the top layer while its closing transition plays.
    const transitions = panel.getAnimations().map(animation => animation.finished)
    void Promise.allSettled(transitions).then(() => requestAnimationFrame(() => {
      if (!panel.open && document.activeElement === document.body) launcher.current?.focus({ preventScroll: true })
    }))
  }

  function sendQuestion(value: string) {
    const question = value.trim()
    if (!question) return

    setQuestions(previous => [...previous, question])
    setDraft("")
    input.current?.focus({ preventScroll: true })
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendQuestion(draft)
  }

  return <div className="easyon-chat">
    <button ref={launcher} className="easyon-chat-launcher glass-surface" type="button"
      aria-haspopup="dialog" aria-controls={`${id}-panel`} aria-expanded={open} onClick={openChat}>
      <ChatMark />
      <span>Pergunte ao <strong>easyOn</strong></span>
      <span className="easyon-chat-send" aria-hidden="true"><ChatIcon name="arrow" /></span>
    </button>

    <dialog ref={dialog} id={`${id}-panel`} className="easyon-chat-panel glass-elevated"
      aria-labelledby={`${id}-title`} onClose={handleClose}
      onClick={event => { if (event.target === event.currentTarget) closeChat() }}>
      <div className="easyon-chat-layout">
        <div className="easyon-chat-header">
          <ChatMark />
          <div className="easyon-chat-heading">
            <h2 id={`${id}-title`}>Ask easyOn</h2>
            <span>Em desenvolvimento</span>
          </div>
          <button className="easyon-chat-icon" type="button" aria-label="Limpar conversa" title="Limpar conversa"
            disabled={questions.length === 0} onClick={() => { setQuestions([]); setDraft(""); input.current?.focus({ preventScroll: true }) }}>
            <ChatIcon name="clear" />
          </button>
          <button ref={closeButton} className="easyon-chat-icon" type="button" aria-label="Fechar Ask easyOn" title="Fechar" onClick={closeChat}>
            <ChatIcon name="close" />
          </button>
        </div>

        <div ref={history} className="easyon-chat-history" role="log" aria-label="Conversa com Ask easyOn" tabIndex={questions.length ? 0 : undefined}>
          {questions.length === 0 ? <div className="easyon-chat-empty">
            <ChatMark />
            <h3>O que você quer saber da sua loja?</h3>
            <p>Experimente uma pergunta de exemplo ou escreva a sua.</p>
          </div> : questions.map((question, index) => <div key={index} className="easyon-chat-exchange">
            <p className="easyon-chat-question">{question}</p>
            {index === 0 && <p className="easyon-chat-notice"><ChatMark /><span>{developmentNotice}</span></p>}
          </div>)}
        </div>

        <div className="easyon-chat-bottom">
          <div className="easyon-chat-examples" role="group" aria-label="Perguntas de exemplo">
            {exampleQuestions.map(question => <button type="button" key={question} onClick={() => sendQuestion(question)}>{question}</button>)}
          </div>
          <form className="easyon-chat-composer" onSubmit={submit}>
            <input ref={input} type="text" aria-label="Pergunta para Ask easyOn" aria-describedby={`${id}-preview`}
              placeholder="Pergunte sobre sua loja..." autoComplete="off" enterKeyHint="send" maxLength={400}
              value={draft} onChange={event => setDraft(event.target.value)} />
            <button className="easyon-chat-send" type="submit" disabled={!draft.trim()} aria-label="Enviar pergunta">
              <ChatIcon name="arrow" />
            </button>
          </form>
          <p id={`${id}-preview`} className="easyon-chat-preview">Prévia interativa · sem consulta a dados</p>
        </div>
      </div>
    </dialog>
  </div>
}
