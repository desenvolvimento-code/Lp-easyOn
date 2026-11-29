import type { TtlPaletteInput } from "../components/teal-treasury-landing/teal-treasury-landing"

// Bridge the original template's palette API to the CSS design tokens.
// Color values have a single source of truth in theme.css.
export const easyOnPalette = {
  page: "var(--eo-bg)",
  paper: "var(--eo-surface)",
  ink: "var(--eo-text)",
  muted: "var(--eo-text-secondary)",
  rule: "var(--eo-border)",
  deep: "var(--eo-bg-secondary)",
  deepInk: "var(--eo-text)",
  deepMuted: "var(--eo-text-secondary)",
  gold: "var(--eo-silver)",
  lilac: "var(--eo-surface-elevated)",
  lilacInk: "var(--eo-text)",
  accent: "var(--eo-primary)",
  accentInk: "var(--eo-primary-ink)",
  good: "var(--eo-silver)",
  chart: ["var(--eo-silver)", "var(--eo-text-secondary)", "var(--eo-text-tertiary)"],
  glow: ["var(--eo-glow-a)", "var(--eo-glow-b)", "var(--eo-glow-c)"],
} satisfies TtlPaletteInput
