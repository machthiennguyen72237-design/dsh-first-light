/**
 * dsh-first-light — Host half.
 *
 * 1. Injects the original FIRST LIGHT opening into DSH's first HTML paint
 *    (CSS + root + runtime + initial config, all inline).
 * 2. Serves GET/POST /dsh-first-light/config for the settings panel.
 * 3. Persists the small settings document under DSH_HOME.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULTS, normalizeConfig } from './config.js'

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const CONFIG_FILE = path.join(DSH_HOME, 'dsh-first-light.json')
const NAME = 'dsh-first-light'
const ROUTE_BASE = '/dsh-first-light'
const ROOT_ID = 'dsh-first-light-root'
const SESSION_KEY = 'dsh-first-light:shown'
const DAY_KEY = 'dsh-first-light:day'
const FAILSAFE_MS = 15000
const AUDIO_DIR = path.join(PACKAGE_ROOT, 'lib', 'audio')
const AUDIO_NAME = /^line-[1-9]\.mp3$/

function readPluginVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'))
    return String(pkg.version || '1.2.0')
  } catch {
    return '1.2.0'
  }
}
const VERSION = readPluginVersion()

function makeTextReader(relativePath) {
  const file = path.join(PACKAGE_ROOT, relativePath)
  let cache = null
  return () => {
    try {
      const stat = fs.statSync(file)
      if (!cache || cache.mtimeMs !== stat.mtimeMs) {
        cache = { mtimeMs: stat.mtimeMs, text: fs.readFileSync(file, 'utf8') }
      }
      return cache.text
    } catch {
      return ''
    }
  }
}
const readCss = makeTextReader('lib/first-light.css')
const readRuntime = makeTextReader('lib/first-light.js')

function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028|\u2029/g, '')
}

function localDateKey() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

function readConfig() {
  try {
    return normalizeConfig(JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')))
  } catch {
    return { ...DEFAULTS }
  }
}

function describeVideo(file) {
  const raw = String(file == null ? '' : file).trim()
  if (!raw) return { configured: false, ok: false, reason: 'empty', path: '' }
  const ext = path.extname(raw).toLowerCase()
  const name = path.basename(raw)
  if (ext !== '.webm' && ext !== '.mp4') return { configured: true, ok: false, reason: 'extension', path: raw, name, ext }
  try {
    const stat = fs.statSync(raw)
    if (!stat.isFile()) return { configured: true, ok: false, reason: 'missing', path: raw, name, ext }
    return { configured: true, ok: true, reason: 'ok', path: raw, name, ext, size: stat.size }
  } catch {
    return { configured: true, ok: false, reason: 'missing', path: raw, name, ext }
  }
}

function writeConfig(input) {
  const config = normalizeConfig(input)
  fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true })
  const tmp = CONFIG_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(config, null, 2) + '\n', 'utf8')
  fs.renameSync(tmp, CONFIG_FILE)
  return config
}

const CRITICAL_CSS = [
  'html.fl-lock,html.fl-lock body{overflow:hidden!important}',
  'html.fl-lock body{background-color:#050b13!important}',
  '#dsh-first-light-root.fl-root{position:fixed;inset:0;z-index:2147483000}'
].join('')

function buildBootScript(config) {
  const cfgJson = safeJson(config)
  const versionJson = safeJson(VERSION)
  return [
    '<script id="dsh-first-light-boot">',
    'window.__DSH_FIRST_LIGHT__=' + cfgJson + ';',
    'window.__DSH_FIRST_LIGHT_VERSION__=' + versionJson + ';',
    '(function(){try{',
    'var c=window.__DSH_FIRST_LIGHT__||{};var skip=c.enabled===false;',
    'if(!skip){try{if(c.mode==="session"&&sessionStorage.getItem(' + safeJson(SESSION_KEY) + ')==="1")skip=true;if(c.mode==="daily"&&localStorage.getItem(' + safeJson(DAY_KEY) + ')==="' + localDateKey() + '")skip=true;}catch(e){}}',
    'if(!skip){document.documentElement.classList.add("fl-lock");',
    'setTimeout(function(){try{if(window.__DSH_FIRST_LIGHT_RUNNING__===true)return;var r=document.getElementById("' + ROOT_ID + '");if(r&&r.parentNode)r.parentNode.removeChild(r);document.documentElement.classList.remove("fl-lock");if(document.body)document.body.style.overflow="";window.__DSH_FIRST_LIGHT_FAILED__=true;}catch(e){}}, ' + FAILSAFE_MS + ');',
    '}',
    '}catch(e){}})();',
    '</script>'
  ].join('')
}

/** Inject before first paint. Returns the HTML unchanged when already present. */
function injectFirstLight(html, config) {
  if (!html || typeof html !== 'string') return html
  if (html.includes('id="' + ROOT_ID + '"')) return html
  const css = readCss()
  const runtime = readRuntime()
  if (!css || !runtime) return html

  const head = '<style id="dsh-first-light-critical">' + CRITICAL_CSS + '</style>'
    + '<style id="dsh-first-light-style">' + css + '</style>'
    + buildBootScript(config)
  const body = '<div id="' + ROOT_ID + '" class="fl-root" data-palette="' + config.palette + '" data-we-surface-preserve></div>'
    + '<script id="dsh-first-light-runtime">' + runtime + '</script>'

  let out = html
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, head + '</head>')
  else out = head + out

  const bodyOpen = /<body(?:\s[^>]*)?>/i
  if (bodyOpen.test(out)) out = out.replace(bodyOpen, (m) => m + body)
  else if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, body + '</body>')
  else out += body
  return out
}

function sendJson(res, code, payload, extraHeaders = {}) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8')
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': String(body.length),
    ...extraHeaders
  })
  res.end(body)
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0
    let closed = false
    const chunks = []
    req.on('data', (chunk) => {
      if (closed) return
      size += chunk.length
      if (size > limit) {
        closed = true
        reject(new Error('request too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => { if (!closed) resolve(Buffer.concat(chunks).toString('utf8')) })
    req.on('error', (err) => { if (!closed) { closed = true; reject(err) } })
  })
}

async function handleConfigRequest(req, res) {
  const method = (req.method || 'GET').toUpperCase()
  if (method === 'GET') {
    const cfg = readConfig()
    sendJson(res, 200, { ok: true, version: VERSION, config: cfg, defaults: DEFAULTS, file: CONFIG_FILE, transitionVideoStatus: describeVideo(cfg.transitionVideo) })
    return
  }
  if (method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'method not allowed' }, { Allow: 'GET, POST' })
    return
  }
  let payload
  try {
    const text = await readBody(req)
    payload = text ? JSON.parse(text) : {}
  } catch (err) {
    sendJson(res, 400, { ok: false, error: String(err && err.message ? err.message : err) })
    return
  }
  try {
    if (payload && payload.action === 'validateVideo') {
      sendJson(res, 200, { ok: true, transitionVideoStatus: describeVideo(payload.transitionVideo) })
      return
    }
    if (payload && payload.action === 'reset') {
      const cfg = writeConfig(DEFAULTS)
      sendJson(res, 200, { ok: true, version: VERSION, config: cfg, defaults: DEFAULTS, file: CONFIG_FILE, transitionVideoStatus: describeVideo(cfg.transitionVideo) })
      return
    }
    const patch = payload && typeof payload.patch === 'object' && payload.patch && !Array.isArray(payload.patch)
      ? payload.patch
      : (payload && typeof payload === 'object' && !Array.isArray(payload) && !('action' in payload) ? payload : {})
    const next = writeConfig({ ...readConfig(), ...patch })
    sendJson(res, 200, { ok: true, version: VERSION, config: next, defaults: DEFAULTS, file: CONFIG_FILE, transitionVideoStatus: describeVideo(next.transitionVideo) })
  } catch (err) {
    sendJson(res, 500, { ok: false, error: String(err && err.message ? err.message : err) })
  }
}

function sendText(res, type, text) {
  const body = Buffer.from(text || '', 'utf8')
  res.writeHead(200, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'Content-Length': String(body.length)
  })
  res.end(body)
}

function handleAudioRequest(req, res) {
  const method = (req.method || 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' })
    res.end()
    return
  }
  let name
  try {
    name = path.basename(decodeURIComponent((req.url || '').split('?')[0]))
  } catch {
    res.writeHead(400); res.end(); return
  }
  if (!AUDIO_NAME.test(name)) {
    res.writeHead(404); res.end(); return
  }
  let bytes
  try { bytes = fs.readFileSync(path.join(AUDIO_DIR, name)) } catch { res.writeHead(404); res.end(); return }
  res.writeHead(200, {
    'Content-Type': 'audio/mpeg',
    'Cache-Control': 'no-store',
    'Content-Length': String(bytes.length)
  })
  if (method === 'HEAD') res.end()
  else res.end(bytes)
}

/** Stream the user-configured local transition video with HTTP Range support. */
function handleTransitionRequest(req, res) {
  const method = (req.method || 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return
  }
  const file = readConfig().transitionVideo
  const ext = path.extname(file || '').toLowerCase()
  if (!file || (ext !== '.webm' && ext !== '.mp4')) { res.writeHead(404); res.end(); return }
  let total
  try {
    const stat = fs.statSync(file)
    if (!stat.isFile() || stat.size <= 0) { res.writeHead(404); res.end(); return }
    total = stat.size
  } catch {
    res.writeHead(404); res.end(); return
  }
  let start = 0
  let end = total - 1
  let code = 200
  const range = req.headers.range
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim())
    if (!match || (match[1] === '' && match[2] === '')) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + total }); res.end(); return
    }
    if (match[1] === '') {
      const suffix = Number(match[2])
      if (!Number.isFinite(suffix) || suffix <= 0) { res.writeHead(416, { 'Content-Range': 'bytes */' + total }); res.end(); return }
      start = Math.max(0, total - suffix)
    } else {
      start = Number(match[1])
      if (match[2] !== '') end = Math.min(total - 1, Number(match[2]))
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total || start < 0) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + total }); res.end(); return
    }
    code = 206
  }
  const headers = {
    'Content-Type': ext === '.webm' ? 'video/webm' : 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
    'Content-Length': String(end - start + 1)
  }
  if (code === 206) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + total
  res.writeHead(code, headers)
  if (method === 'HEAD') { res.end(); return }
  const stream = fs.createReadStream(file, { start, end })
  stream.on('error', () => { try { res.destroy() } catch { /* noop */ } })
  req.on('close', () => { try { stream.destroy() } catch { /* noop */ } })
  stream.pipe(res)
}

export const name = NAME
export const inject = ['webServer']

export function apply(ctx) {
  const webServer = ctx.webServer
  if (!webServer || typeof webServer.register !== 'function' || typeof webServer.tapIndex !== 'function') {
    try { ctx.logger?.warn?.('[' + NAME + '] webServer is unavailable; FIRST LIGHT stays dormant.') } catch { /* ignore */ }
    return
  }

  const disposers = []
  disposers.push(webServer.register({
    kind: 'exact',
    path: ROUTE_BASE + '/config',
    auth: 'required',
    handler: handleConfigRequest
  }))
  disposers.push(webServer.register({
    kind: 'exact',
    path: ROUTE_BASE + '/runtime.css',
    auth: 'required',
    handler: (req, res) => sendText(res, 'text/css; charset=utf-8', readCss())
  }))
  disposers.push(webServer.register({
    kind: 'exact',
    path: ROUTE_BASE + '/runtime.js',
    auth: 'required',
    handler: (req, res) => sendText(res, 'application/javascript; charset=utf-8', readRuntime())
  }))
  disposers.push(webServer.register({
    kind: 'prefix',
    path: ROUTE_BASE + '/audio',
    auth: 'required',
    handler: handleAudioRequest
  }))
  disposers.push(webServer.register({
    kind: 'exact',
    path: ROUTE_BASE + '/transition',
    auth: 'required',
    handler: handleTransitionRequest
  }))
  disposers.push(webServer.tapIndex((html) => {
    try { return injectFirstLight(html, readConfig()) } catch { return html }
  }))

  ctx.effect(() => () => {
    for (const dispose of disposers) {
      try { dispose() } catch { /* ignore cleanup errors */ }
    }
  })
}

export const __test = { injectFirstLight, normalizeConfig, readConfig, writeConfig, describeVideo, handleAudioRequest, handleTransitionRequest, CRITICAL_CSS, CONFIG_FILE, AUDIO_DIR }
