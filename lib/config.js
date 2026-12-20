/**
 * Shared, dependency-free configuration rules for dsh-first-light.
 * The Host validates persisted values; the startup runtime mirrors the same
 * limits so an injected first-paint configuration can never look broken.
 */
export const DEFAULTS = Object.freeze({
  enabled: true,
  mode: 'session',
  palette: 'abyss',
  speed: 1,
  name: '探索者',
  headlineA: '让思想',
  headlineB: '开始发光',
  respectReducedMotion: true,
  showSkip: true,
  wallpaperLink: true,
  soundEffects: true,
  jarvisVoice: true,
  audioVolume: 0.8,
  transitionEnabled: true,
  transitionVideo: ''
})

const MODES = ['session', 'always', 'daily']
const PALETTES = ['abyss', 'ember']
const BOOLEANS = ['enabled', 'respectReducedMotion', 'showSkip', 'wallpaperLink', 'soundEffects', 'jarvisVoice', 'transitionEnabled']

function asBool(value, fallback) {
  if (typeof value === 'boolean') return value
  if (value === 1 || value === '1' || value === 'true') return true
  if (value === 0 || value === '0' || value === 'false') return false
  return fallback
}

function asText(value, fallback, max) {
  const text = String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim()
  const chars = Array.from(text).slice(0, max).join('')
  return chars || fallback
}

/** Return a complete, safe config, clamping every numeric and text field. */
export function normalizeConfig(input) {
  const src = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const out = {}
  for (const key of BOOLEANS) out[key] = asBool(src[key], DEFAULTS[key])
  out.mode = MODES.includes(src.mode) ? src.mode : DEFAULTS.mode
  out.palette = PALETTES.includes(src.palette) ? src.palette : DEFAULTS.palette
  const n = Number(src.speed)
  out.speed = Number.isFinite(n) ? Math.min(1.7, Math.max(0.6, Math.round(n * 100) / 100)) : DEFAULTS.speed
  const volume = Number(src.audioVolume)
  out.audioVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, Math.round(volume * 100) / 100)) : DEFAULTS.audioVolume
  out.name = asText(src.name, DEFAULTS.name, 24)
  out.headlineA = asText(src.headlineA, DEFAULTS.headlineA, 14)
  out.headlineB = asText(src.headlineB, DEFAULTS.headlineB, 14)
  out.transitionVideo = Array.from(String(src.transitionVideo == null ? '' : src.transitionVideo).replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, 512).join('')
  return out
}
