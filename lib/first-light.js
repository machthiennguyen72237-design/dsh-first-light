/* FIRST LIGHT — original first-paint opening for DeepSeek Harness.
 * Dependency-free DOM/CSS/Canvas-free motion, original sound design generated
 * in Web Audio, optional locally hosted J.A.R.V.I.S.-style synthesized lines,
 * and a user-supplied local transition film. Exposes a replay API to Settings
 * and always releases the page, including on errors. */
(function () {
  'use strict'

  var ROOT_ID = 'dsh-first-light-root'
  var ROUTE_BASE = '/dsh-first-light'
  if (window.__DSH_FIRST_LIGHT_RUNTIME__) return
  window.__DSH_FIRST_LIGHT_RUNTIME__ = true

  var SESSION_KEY = 'dsh-first-light:shown'
  var DAY_KEY = 'dsh-first-light:day'
  var DEFAULTS = {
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
  }
  var STAGES = [
    {
      key: 'awaken', cls: 'fl-awake', percent: 22, index: '01 / 04',
      status: '唤醒内核 / AWAKENING',
      live: '先有一粒好奇，然后有光。'
    },
    {
      key: 'weave', cls: 'fl-weave', percent: 48, index: '02 / 04',
      status: '编织思路 / WEAVING',
      live: '把纷乱线索，编成一条清晰的路。'
    },
    {
      key: 'link', cls: 'fl-link', percent: 76, index: '03 / 04',
      status: '连接上下文 / LINKING',
      live: '思考、工具与记忆，此刻同频。'
    },
    {
      key: 'ready', cls: 'fl-ready', percent: 100, index: '04 / 04',
      status: '一切就绪 / READY',
      live: '你的下一程，从这里开始。'
    }
  ]
  var TIMELINE = [140, 3200, 6360, 8980]
  var READY_HOLD = 3300
  var JARVIS_LINES = [
    'Good evening. Systems online.',
    'Threads aligned. Context in focus.',
    'Connected. All systems ready.',
    'Welcome back. Shall we begin?'
  ]
  var state = null
  var transitionState = null

  /* On Windows Desktop the native minimize / maximize / close overlay follows
     the app theme and would leave a bright rectangle over the dark opening.
     DSH's preload samples a hidden theme probe; while FIRST LIGHT is on stage we
     ask it for fully transparent overlay colours, then restore it on exit. This
     is a silent no-op in browsers, on other platforms, and if DSH changes its
     chrome implementation. A 30-second hold plus a root-removal observer makes
     it impossible to leave the window controls hidden. */
  var titlebar = (function () {
    var CLEAR = 'rgba(0, 0, 0, 0)'
    var VARS = ['--dsw-specific-sidebar-fill', '--dsw-alias-label-primary']
    var active = false
    var probe = null
    var originalBg = null
    var originalColor = null
    var savedVars = {}
    var timers = []
    var hold = null
    var poll = null
    var settledHits = 0

    function isDesktopWindows() {
      try {
        var ua = (window.navigator && window.navigator.userAgent) || ''
        if (!/Win/.test(ua)) return false
        var proto = window.location && window.location.protocol
        return proto === 'dsh-app:' || !!(document.documentElement && document.documentElement.hasAttribute('data-windows-titlebar'))
      } catch (e) { return false }
    }

    function findProbe() {
      try {
        var found = document.querySelector('span[style*="dsw-specific-sidebar-fill"]')
        if (found) return found
        var spans = document.querySelectorAll('span')
        for (var i = 0; i < spans.length; i++) {
          var s = spans[i]
          if (!s.style || typeof s.style.getPropertyValue !== 'function') continue
          if (String(s.style.getPropertyValue('background-color')).indexOf('--dsw-specific-sidebar-fill') !== -1) return s
        }
      } catch (e) { /* no probe visible yet */ }
      return null
    }

    function rememberProbe(next) {
      probe = next
      if (!probe) return
      try {
        var bg = probe.style.getPropertyValue('background-color')
        var color = probe.style.getPropertyValue('color')
        if (bg) originalBg = bg
        if (color) originalColor = color
      } catch (e) { /* noop */ }
    }

    function poke() {
      try {
        var st = document.createElement('style')
        st.setAttribute('data-fl-chrome-poke', '1')
        st.textContent = '/*fl*/'
        ;(document.head || document.documentElement).appendChild(st)
        if (st.parentNode) st.parentNode.removeChild(st)
      } catch (e) { /* noop */ }
      try {
        if (document.body && document.body.style) {
          document.body.style.setProperty('--fl-chrome-poke', String(Date.now() % 1000000))
          document.body.style.removeProperty('--fl-chrome-poke')
        }
      } catch (e) { /* noop */ }
    }

    function paint() {
      if (!active) return
      try {
        if (!probe || probe.isConnected === false) rememberProbe(findProbe())
        if (probe) {
          probe.style.setProperty('background-color', CLEAR)
          probe.style.setProperty('color', CLEAR)
        }
        for (var i = 0; i < VARS.length; i++) document.documentElement.style.setProperty(VARS[i], CLEAR)
        poke()
      } catch (e) { /* noop */ }
    }

    function stopTimers() {
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i])
      timers = []
      if (hold) { clearTimeout(hold); hold = null }
      if (poll) { clearInterval(poll); poll = null }
    }

    function hide() {
      if (!isDesktopWindows()) return false
      if (active) {
        if (hold) clearTimeout(hold)
        hold = setTimeout(show, 30000)
        return true
      }
      active = true
      settledHits = 0
      try {
        for (var i = 0; i < VARS.length; i++) savedVars[VARS[i]] = document.documentElement.style.getPropertyValue(VARS[i])
        rememberProbe(findProbe())
        paint()
        var retries = [120, 420, 1000, 1900, 3200]
        for (var r = 0; r < retries.length; r++) timers.push(setTimeout(paint, retries[r]))
        hold = setTimeout(show, 30000)
        poll = setInterval(function () {
          if (!active) return
          try {
            if (probe && probe.isConnected !== false && typeof window.getComputedStyle === 'function' && window.getComputedStyle(probe).backgroundColor === CLEAR) {
              settledHits++
              if (settledHits >= 2) { clearInterval(poll); poll = null }
              return
            }
          } catch (e) { /* keep trying */ }
          settledHits = 0
          paint()
        }, 550)
      } catch (e) { /* noop */ }
      return true
    }

    function show() {
      if (!active) return
      active = false
      stopTimers()
      try {
        if (probe) {
          if (originalBg) probe.style.setProperty('background-color', originalBg)
          else probe.style.removeProperty('background-color')
          if (originalColor) probe.style.setProperty('color', originalColor)
          else probe.style.removeProperty('color')
        }
        for (var i = 0; i < VARS.length; i++) {
          if (savedVars[VARS[i]]) document.documentElement.style.setProperty(VARS[i], savedVars[VARS[i]])
          else document.documentElement.style.removeProperty(VARS[i])
        }
        poke()
      } catch (e) { /* noop */ }
      probe = null
      settledHits = 0
    }

    try {
      if (typeof MutationObserver === 'function' && document.body) {
        new MutationObserver(function (mutations) {
          for (var m = 0; m < mutations.length; m++) {
            var removed = mutations[m].removedNodes
            for (var n = 0; removed && n < removed.length; n++) {
              if (removed[n] && removed[n].id === ROOT_ID) {
                if (transitionState && transitionState.active) return
                show(); return
              }
            }
          }
        }).observe(document.body, { childList: true })
      }
      window.addEventListener('pagehide', show)
    } catch (e) { /* noop */ }

    return { hide: hide, show: show, isDesktopWindows: isDesktopWindows }
  })()

  function asBool(value, fallback) {
    if (typeof value === 'boolean') return value
    if (value === 1 || value === '1' || value === 'true') return true
    if (value === 0 || value === '0' || value === 'false') return false
    return fallback
  }

  function asText(value, fallback, max) {
    var text = String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').trim()
    var chars = Array.from(text).slice(0, max).join('')
    return chars || fallback
  }

  function normalize(input) {
    var src = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
    var speed = Number(src.speed)
    var volume = Number(src.audioVolume)
    return {
      enabled: asBool(src.enabled, DEFAULTS.enabled),
      mode: src.mode === 'always' || src.mode === 'daily' || src.mode === 'session' ? src.mode : DEFAULTS.mode,
      palette: src.palette === 'ember' ? 'ember' : 'abyss',
      speed: Number.isFinite(speed) ? Math.min(1.7, Math.max(0.6, Math.round(speed * 100) / 100)) : DEFAULTS.speed,
      name: asText(src.name, DEFAULTS.name, 24),
      headlineA: asText(src.headlineA, DEFAULTS.headlineA, 14),
      headlineB: asText(src.headlineB, DEFAULTS.headlineB, 14),
      respectReducedMotion: asBool(src.respectReducedMotion, DEFAULTS.respectReducedMotion),
      showSkip: asBool(src.showSkip, DEFAULTS.showSkip),
      wallpaperLink: asBool(src.wallpaperLink, DEFAULTS.wallpaperLink),
      soundEffects: asBool(src.soundEffects, DEFAULTS.soundEffects),
      jarvisVoice: asBool(src.jarvisVoice, DEFAULTS.jarvisVoice),
      audioVolume: Number.isFinite(volume) ? Math.min(1, Math.max(0, Math.round(volume * 100) / 100)) : DEFAULTS.audioVolume,
      transitionEnabled: asBool(src.transitionEnabled, DEFAULTS.transitionEnabled),
      transitionVideo: Array.from(String(src.transitionVideo == null ? '' : src.transitionVideo).replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, 512).join('')
    }
  }

  function localDateKey() {
    var d = new Date()
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  }

  function readStore(store, key) {
    try {
      var s = window[store]
      return s ? s.getItem(key) : null
    } catch (e) { return null }
  }

  function writeStore(store, key, value) {
    try {
      var s = window[store]
      if (s) s.setItem(key, value)
    } catch (e) { /* private mode or quota; the opening still runs */ }
  }

  function shouldPlay(cfg) {
    if (!cfg.enabled) return false
    if (cfg.mode === 'session' && readStore('sessionStorage', SESSION_KEY) === '1') return false
    if (cfg.mode === 'daily' && readStore('localStorage', DAY_KEY) === localDateKey()) return false
    return true
  }

  function markShown(cfg) {
    if (cfg.mode === 'session') writeStore('sessionStorage', SESSION_KEY, '1')
    if (cfg.mode === 'daily') writeStore('localStorage', DAY_KEY, localDateKey())
  }

  function pad2(n) {
    return String(n).padStart(2, '0')
  }

  function setText(root, key, value) {
    var nodes = root.querySelectorAll('[data-fl-bind="' + key + '"]')
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = value
  }

  function makeTickPath() {
    var out = ''
    for (var i = 0; i < 72; i++) {
      var major = i % 6 === 0
      var angle = (i * 5 - 90) * Math.PI / 180
      var r1 = major ? 217 : 225
      var r2 = 232
      var x1 = 260 + Math.cos(angle) * r1
      var y1 = 260 + Math.sin(angle) * r1
      var x2 = 260 + Math.cos(angle) * r2
      var y2 = 260 + Math.sin(angle) * r2
      out += 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1)
    }
    return out
  }

  function buildMarkup() {
    var ticks = makeTickPath()
    return [
      '<div class="fl-backdrop" aria-hidden="true">',
      '  <span class="fl-aurora fl-aurora-a"></span>',
      '  <span class="fl-aurora fl-aurora-b"></span>',
      '  <span class="fl-grid"></span>',
      '  <span class="fl-vignette"></span>',
      '</div>',
      '<header class="fl-top">',
      '  <div class="fl-brand">',
      '    <svg class="fl-brand-mark" viewBox="0 0 36 36" aria-hidden="true" focusable="false">',
      '      <circle cx="18" cy="18" r="14.3" fill="none" stroke="currentColor" stroke-width="1.25" opacity=".55"/>',
      '      <path d="M18 4.6L20.7 14L31.4 18L20.7 22L18 31.4L15.3 22L4.6 18L15.3 14Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
      '      <path d="M15.2 13.8V22.2M20.8 13.8V22.2M15.2 18H20.8" fill="none" stroke="var(--fl-accent)" stroke-width="1.6" stroke-linecap="round"/>',
      '      <circle cx="18" cy="18" r="1.15" fill="currentColor"/>',
      '    </svg>',
      '    <div class="fl-brand-copy">',
      '      <span class="fl-brand-name">DEEPSEEK HARNESS</span>',
      '      <span class="fl-brand-meta">FIRST LIGHT <i>/</i> OPENING SEQUENCE <b class="fl-wallpaper-chip">WALLPAPER · GLASS</b></span>',
      '    </div>',
      '  </div>',
      '  <button class="fl-skip" type="button" data-fl-action="skip" aria-label="跳过开机画面">',
      '    <span class="fl-skip-word">跳过</span><span class="fl-skip-sep">/</span><span class="fl-skip-en">SKIP</span><kbd>ESC</kbd><span class="fl-skip-arrow" aria-hidden="true">↗</span>',
      '  </button>',
      '</header>',
      '<main class="fl-stage">',
      '  <section class="fl-copy">',
      '    <div class="fl-kicker">',
      '      <span class="fl-kicker-line"></span>',
      '      <span class="fl-kicker-text">A NEW LIGHT FOR MAKING</span>',
      '      <span class="fl-kicker-index" data-fl-bind="index">00 / 04</span>',
      '    </div>',
      '    <h1 class="fl-headline">',
      '      <span class="fl-headline-line"><span class="fl-headline-ink" data-fl-bind="headlineA"></span></span>',
      '      <span class="fl-headline-line"><span class="fl-headline-ink fl-headline-accent" data-fl-bind="headlineB"></span></span>',
      '    </h1>',
      '    <div class="fl-captions">',
      '      <div class="fl-caption" data-fl-caption="awaken" aria-hidden="true">',
      '        <p>先有一粒好奇，然后有光。</p>',
      '        <span><i class="fl-jarvis-mark">J.A.R.V.I.S.</i>GOOD EVENING. SYSTEMS ONLINE.</span>',
      '      </div>',
      '      <div class="fl-caption" data-fl-caption="weave" aria-hidden="true">',
      '        <p>把纷乱线索，编成一条清晰的路。</p>',
      '        <span><i class="fl-jarvis-mark">J.A.R.V.I.S.</i>THREADS ALIGNED. CONTEXT IN FOCUS.</span>',
      '      </div>',
      '      <div class="fl-caption" data-fl-caption="link" aria-hidden="true">',
      '        <p>思考、工具与记忆，此刻同频。</p>',
      '        <span><i class="fl-jarvis-mark">J.A.R.V.I.S.</i>CONNECTED. ALL SYSTEMS READY.</span>',
      '      </div>',
      '      <div class="fl-caption" data-fl-caption="ready" aria-hidden="true">',
      '        <p>你好，<em data-fl-bind="name"></em>。下一程，由你定义。</p>',
      '        <span><i class="fl-jarvis-mark">J.A.R.V.I.S.</i>WELCOME BACK. SHALL WE BEGIN?</span>',
      '      </div>',
      '    </div>',
      '    <div class="fl-cta-row">',
      '      <button class="fl-enter" type="button" data-fl-action="enter" tabindex="-1">',
      '        <span class="fl-enter-label" data-fl-bind="enterLabel">进入工作台</span><span class="fl-enter-icon" aria-hidden="true">→</span>',
      '      </button>',
      '      <span class="fl-cta-note" data-fl-bind="ctaNote">按 Enter 或点击，启程。</span>',
      '    </div>',
      '    <div class="fl-sr" role="status" aria-live="polite" data-fl-bind="live"></div>',
      '  </section>',
      '  <aside class="fl-artwrap" aria-hidden="true">',
      '    <span class="fl-art-halo"></span>',
      '    <svg class="fl-art" viewBox="0 0 520 520" fill="none" aria-hidden="true" focusable="false">',
      '      <defs>',
      '        <radialGradient id="fl-core-grad" cx="50%" cy="50%" r="50%">',
      '          <stop offset="0%" class="fl-stop-core"/>',
      '          <stop offset="34%" class="fl-stop-primary" stop-opacity=".50"/>',
      '          <stop offset="100%" class="fl-stop-primary" stop-opacity="0"/>',
      '        </radialGradient>',
      '        <linearGradient id="fl-star-line-grad" x1="82" y1="80" x2="438" y2="440" gradientUnits="userSpaceOnUse">',
      '          <stop offset="0%" class="fl-stop-primary"/>',
      '          <stop offset="52%" class="fl-stop-ice"/>',
      '          <stop offset="100%" class="fl-stop-accent"/>',
      '        </linearGradient>',
      '        <linearGradient id="fl-star-fill-grad" x1="130" y1="110" x2="390" y2="410" gradientUnits="userSpaceOnUse">',
      '          <stop offset="0%" class="fl-stop-primary" stop-opacity=".9"/>',
      '          <stop offset="55%" class="fl-stop-primary" stop-opacity=".18"/>',
      '          <stop offset="100%" class="fl-stop-accent" stop-opacity=".6"/>',
      '        </linearGradient>',
      '        <linearGradient id="fl-sweep-grad" x1="70" y1="260" x2="450" y2="260" gradientUnits="userSpaceOnUse">',
      '          <stop offset="0%" class="fl-stop-primary" stop-opacity="0"/>',
      '          <stop offset="55%" class="fl-stop-ice" stop-opacity=".85"/>',
      '          <stop offset="100%" class="fl-stop-accent" stop-opacity="0"/>',
      '        </linearGradient>',
      '      </defs>',
      '      <circle class="fl-art-glow" cx="260" cy="260" r="184" fill="url(#fl-core-grad)"/>',
      '      <g class="fl-orbits">',
      '        <circle class="fl-ring fl-ring-outer" cx="260" cy="260" r="251" pathLength="1"/>',
      '        <circle class="fl-ring fl-ring-dash" cx="260" cy="260" r="207" pathLength="1"/>',
      '        <path class="fl-ticks" d="' + ticks + '"/>',
      '        <g class="fl-orbit-nodes">',
      '          <circle cx="260" cy="9" r="3.1"/>',
      '          <circle cx="511" cy="260" r="2.4"/>',
      '          <circle cx="260" cy="511" r="3.1"/>',
      '          <circle cx="9" cy="260" r="2.4"/>',
      '        </g>',
      '      </g>',
      '      <g class="fl-tilt">',
      '        <ellipse class="fl-ring fl-ring-tilt" cx="260" cy="260" rx="245" ry="107" transform="rotate(-34 260 260)" pathLength="1"/>',
      '        <ellipse class="fl-ring fl-ring-tilt fl-ring-tilt-b" cx="260" cy="260" rx="245" ry="107" transform="rotate(34 260 260)" pathLength="1"/>',
      '      </g>',
      '      <g class="fl-sweep">',
      '        <circle cx="260" cy="260" r="176" pathLength="1" stroke="url(#fl-sweep-grad)" stroke-width="1.4" stroke-linecap="round"/>',
      '      </g>',
      '      <g class="fl-satellites">',
      '        <path class="fl-sat-line" d="M62 158H92M428 362H458M158 458V428M362 62V92"/>',
      '        <circle cx="62" cy="158" r="2.2"/><circle cx="458" cy="362" r="2.2"/>',
      '        <circle cx="158" cy="458" r="2.2"/><circle cx="362" cy="62" r="2.2"/>',
      '      </g>',
      '      <g class="fl-beacon">',
      '        <path class="fl-star-fill" d="M260 80L286 206L438 260L286 314L260 440L234 314L82 260L234 206Z" fill="url(#fl-star-fill-grad)"/>',
      '        <path class="fl-star-outline" d="M260 80L286 206L438 260L286 314L260 440L234 314L82 260L234 206Z" pathLength="1" stroke="url(#fl-star-line-grad)" stroke-width="1.8" stroke-linejoin="round"/>',
      '        <path class="fl-star-inner" d="M260 124L277 221L376 260L277 299L260 396L243 299L144 260L243 221Z" pathLength="1" stroke="url(#fl-star-line-grad)" stroke-width="1" stroke-linejoin="round"/>',
      '        <path class="fl-h-rail fl-h-rail-left" d="M219 194V326" pathLength="1"/>',
      '        <path class="fl-h-rail fl-h-rail-right" d="M301 194V326" pathLength="1"/>',
      '        <path class="fl-h-bridge" d="M219 260H301" pathLength="1"/>',
      '        <circle class="fl-core-dot" cx="260" cy="260" r="6.5"/>',
      '        <circle class="fl-core-ring" cx="260" cy="260" r="15"/>',
      '      </g>',
      '      <g class="fl-sparkles">',
      '        <circle cx="167" cy="131" r="1.6"/><circle cx="365" cy="152" r="1.2"/>',
      '        <circle cx="394" cy="338" r="1.6"/><circle cx="139" cy="333" r="1.2"/>',
      '        <circle cx="310" cy="78" r="1.25"/><circle cx="111" cy="261" r="1.25"/>',
      '      </g>',
      '    </svg>',
      '    <span class="fl-art-label fl-art-label-top">THE HARNESS <i>·</i> 01</span>',
      '    <span class="fl-art-label fl-art-label-bottom">LIGHT / THREAD / FORM</span>',
      '    <span class="fl-art-corner fl-art-corner-tl"></span><span class="fl-art-corner fl-art-corner-br"></span>',
      '  </aside>',
      '</main>',
      '<footer class="fl-footer">',
      '  <div class="fl-progress">',
      '    <div class="fl-progress-head">',
      '      <span data-fl-bind="status">点亮第一束光 / IGNITING</span>',
      '      <span><b data-fl-bind="percent">04</b><i>%</i></span>',
      '    </div>',
      '    <div class="fl-track" role="progressbar" aria-label="开机进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="4">',
      '      <span class="fl-track-fill"></span><span class="fl-track-tip"></span>',
      '    </div>',
      '  </div>',
      '  <div class="fl-chapters" aria-hidden="true">',
      '    <span data-fl-chapter="0"><b>01</b> 唤醒</span>',
      '    <span data-fl-chapter="1"><b>02</b> 编织</span>',
      '    <span data-fl-chapter="2"><b>03</b> 连接</span>',
      '    <span data-fl-chapter="3"><b>04</b> 就绪</span>',
      '  </div>',
      '  <div class="fl-wordmark"><span class="fl-audio-meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="fl-wordmark-dot"></span>FIRST LIGHT <i>/</i> v<span data-fl-bind="version"></span></div>',
      '</footer>',
      '<div class="fl-audio-gate" data-fl-audio-gate hidden>',
      '  <div class="fl-audio-card" role="group" aria-label="开启声音">',
      '    <span class="fl-audio-eyebrow">J.A.R.V.I.S. <i>/</i> AUDIO STANDBY</span>',
      '    <h2 class="fl-audio-title">轻触启程，听见第一束光</h2>',
      '    <p class="fl-audio-copy">浏览器需要一次点击才能播放 J.A.R.V.I.S. 语音与界面音效。</p>',
      '    <div class="fl-audio-actions">',
      '      <button class="fl-audio-unlock" type="button" data-fl-action="unlock-audio">开启声音并启程 <span aria-hidden="true">→</span></button>',
      '      <button class="fl-audio-silent" type="button" data-fl-action="silent-start">本次静音启程</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('')
  }

  function setStageMeta(root, rootState, meta) {
    var active = STAGES.indexOf(meta)
    root.dataset.stage = meta.key
    setText(root, 'status', meta.status)
    setText(root, 'percent', pad2(meta.percent))
    setText(root, 'index', meta.index)
    setText(root, 'live', meta.live + (active >= 0 && JARVIS_LINES[active] ? ' J.A.R.V.I.S. ' + JARVIS_LINES[active] : ''))
    var bar = root.querySelector('.fl-track')
    if (bar) bar.setAttribute('aria-valuenow', String(meta.percent))
    var fill = root.querySelector('.fl-track-fill')
    var tip = root.querySelector('.fl-track-tip')
    var scale = String(meta.percent / 100)
    if (fill) fill.style.transform = 'scaleX(' + scale + ')'
    if (tip) tip.style.left = (meta.percent + '%')
    var chapters = root.querySelectorAll('[data-fl-chapter]')
    for (var i = 0; i < chapters.length; i++) {
      chapters[i].classList.toggle('is-active', i === active)
      chapters[i].classList.toggle('is-done', active > i)
    }
    var captions = root.querySelectorAll('[data-fl-caption]')
    for (var c = 0; c < captions.length; c++) {
      if (captions[c].getAttribute('data-fl-caption') === meta.key) captions[c].removeAttribute('aria-hidden')
      else captions[c].setAttribute('aria-hidden', 'true')
    }
    if (rootState) rootState.stage = active
  }

  /* ── audio: original Web Audio motifs + locally hosted J.A.R.V.I.S.-style
     synthesized lines (no movie audio, no speechSynthesis at runtime) ─────── */

  function audioRequested(cfg) {
    return !!(cfg && Number(cfg.audioVolume) > 0 && (cfg.soundEffects || cfg.jarvisVoice))
  }

  function initAudioContext(s) {
    if (s.audioCtx) return s.audioCtx
    var AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    try {
      var ctx = new AC()
      var master = ctx.createGain()
      master.gain.value = Math.max(0, Math.min(1, Number(s.cfg.audioVolume) || 0)) * 0.9
      master.connect(ctx.destination)
      s.audioCtx = ctx
      s.audioMaster = master
      return ctx
    } catch (e) { return null }
  }

  function stopVoice(s) {
    if (!s || !s.voice) return
    try { s.voice.pause(); s.voice.currentTime = 0 } catch (e) { /* noop */ }
    s.voice = null
  }

  function closeAudio(s) {
    if (!s) return
    stopVoice(s)
    if (s.audioCtx) {
      try {
        if (s.audioCtx.state !== 'closed' && typeof s.audioCtx.close === 'function') {
          var closing = s.audioCtx.close()
          if (closing && closing.catch) closing.catch(function () {})
        }
      } catch (e) { /* noop */ }
      s.audioCtx = null
      s.audioMaster = null
      s.audioReady = false
    }
  }

  function playVoice(s, line, rate) {
    if (!s || !s.cfg.jarvisVoice || !s.audioReady || s.silent) return
    try {
      stopVoice(s)
      var audioVersion = window.__DSH_FIRST_LIGHT_VERSION__ || '1.2.0'
      var audio = new window.Audio(ROUTE_BASE + '/audio/line-' + line + '.mp3?v=' + encodeURIComponent(audioVersion))
      audio.preload = 'auto'
      audio.volume = Math.max(0, Math.min(1, Number(s.cfg.audioVolume) || 0))
      try { audio.playbackRate = Math.min(1.7, Math.max(0.6, Number(rate) || 1)) } catch (e) { /* noop */ }
      s.voice = audio
      s.voiceLine = line
      var played = audio.play()
      if (played && played.catch) played.catch(function () { if (s.voice === audio) s.voice = null })
    } catch (e) { /* noop */ }
  }

  function playTone(s, freq, offset, dur, type, gain, endFreq) {
    if (!s || !s.audioReady || s.silent || !s.cfg.soundEffects || !s.audioCtx || !s.audioMaster) return
    try {
      var ctx = s.audioCtx
      var t = ctx.currentTime + Math.max(0, offset || 0)
      var osc = ctx.createOscillator()
      var amp = ctx.createGain()
      osc.type = type || 'sine'
      osc.frequency.setValueAtTime(Math.max(1, freq), t)
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t + dur)
      amp.gain.setValueAtTime(0.0001, t)
      amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.08), t + Math.min(0.07, dur * 0.25))
      amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      osc.connect(amp).connect(s.audioMaster)
      osc.start(t)
      osc.stop(t + dur + 0.06)
    } catch (e) { /* noop */ }
  }

  function playNoise(s, offset, dur, gain, filterType, f0, f1, q) {
    if (!s || !s.audioReady || s.silent || !s.cfg.soundEffects || !s.audioCtx || !s.audioMaster) return
    try {
      var ctx = s.audioCtx
      var t = ctx.currentTime + Math.max(0, offset || 0)
      var rate = ctx.sampleRate
      var length = Math.max(1, Math.floor(rate * dur))
      var buffer = ctx.createBuffer(1, length, rate)
      var data = buffer.getChannelData(0)
      for (var i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / length)
      }
      var source = ctx.createBufferSource()
      source.buffer = buffer
      var filter = ctx.createBiquadFilter()
      filter.type = filterType || 'bandpass'
      filter.Q.value = q || 0.8
      filter.frequency.setValueAtTime(f0 || 500, t)
      if (f1) filter.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur)
      var amp = ctx.createGain()
      amp.gain.value = gain || 0.05
      source.connect(filter).connect(amp).connect(s.audioMaster)
      source.start(t)
      source.stop(t + dur + 0.02)
    } catch (e) { /* noop */ }
  }

  function playSfx(s, key) {
    if (!s || !s.audioReady || s.silent || !s.cfg.soundEffects || !s.audioCtx || !s.audioMaster) return
    try { if (s.audioCtx.state === 'suspended') s.audioCtx.resume() } catch (e) { /* noop */ }
    if (key === 'ignite') {
      playTone(s, 110, 0, 0.95, 'sine', 0.12, 185)
      playTone(s, 220, 0.25, 0.75, 'sine', 0.045, 330)
      playNoise(s, 0, 0.65, 0.045, 'lowpass', 180, 1600, 0.8)
    } else if (key === 'awaken') {
      playTone(s, 523.25, 0.01, 0.25, 'sine', 0.10)
      playTone(s, 659.25, 0.12, 0.30, 'triangle', 0.075)
      playTone(s, 783.99, 0.24, 0.46, 'sine', 0.07)
      playNoise(s, 0.02, 0.65, 0.03, 'bandpass', 750, 2500, 0.9)
      for (var i = 0; i < 4; i++) playTone(s, 1568 + i * 120, 0.36 + i * 0.08, 0.08, 'sine', 0.026)
    } else if (key === 'weave') {
      var weaveNotes = [392, 523.25, 659.25, 783.99]
      for (var w = 0; w < weaveNotes.length; w++) playTone(s, weaveNotes[w], w * 0.085, 0.32, 'triangle', 0.065)
      playNoise(s, 0, 0.5, 0.028, 'bandpass', 1800, 600, 1)
    } else if (key === 'link') {
      playNoise(s, 0.02, 0.6, 0.075, 'bandpass', 280, 3600, 0.7)
      var linkNotes = [440, 587.33, 880, 1174.66]
      for (var l = 0; l < linkNotes.length; l++) playTone(s, linkNotes[l], l * 0.09, 0.4, 'sine', 0.055)
      playTone(s, 880, 0.45, 0.55, 'sine', 0.03)
    } else if (key === 'ready') {
      var chord = [523.25, 659.25, 783.99, 1046.5, 1318.51]
      for (var r = 0; r < chord.length; r++) playTone(s, chord[r], r * 0.075, 0.7 + r * 0.08, 'sine', 0.07 - r * 0.004)
      playNoise(s, 0.04, 0.9, 0.025, 'bandpass', 500, 5000, 0.7)
      playTone(s, 261.63, 0, 1.25, 'sine', 0.045)
    } else if (key === 'handoff') {
      playTone(s, 155, 0, 1.05, 'sine', 0.15, 52)
      playNoise(s, 0, 1.1, 0.12, 'lowpass', 180, 4200, 0.6)
      playTone(s, 880, 0.08, 0.75, 'sine', 0.04, 220)
      var handoffNotes = [392, 523.25, 783.99]
      for (var h = 0; h < handoffNotes.length; h++) playTone(s, handoffNotes[h], 0.28 + h * 0.1, 0.48, 'triangle', 0.05)
    } else if (key === 'pulse') {
      playNoise(s, 0, 0.65, 0.055, 'bandpass', 500, 3200, 0.8)
      playTone(s, 660, 0.02, 0.4, 'sine', 0.055)
      playTone(s, 990, 0.14, 0.55, 'triangle', 0.045)
    } else if (key === 'outro') {
      playTone(s, 523.25, 0, 0.45, 'sine', 0.075)
      playTone(s, 783.99, 0.12, 0.55, 'sine', 0.06)
      playTone(s, 1046.5, 0.25, 0.8, 'sine', 0.055)
      playNoise(s, 0, 0.55, 0.04, 'bandpass', 700, 2600, 0.7)
    }
  }

  function playStageAudio(s, index) {
    if (!s || !s.audioReady || s.silent) return
    var cues = ['awaken', 'weave', 'link', 'ready']
    if (s.cfg.soundEffects) playSfx(s, cues[index])
    if (s.cfg.jarvisVoice) playVoice(s, index + 1, s.cfg.speed)
  }

  function playTransitionCue(ts, line, text, hideAfter) {
    if (!ts || !ts.active || transitionState !== ts) return
    playVoice(ts, line, 1)
    var caption = ts.layer.querySelector('[data-fl-transition-caption]')
    if (!caption) return
    caption.textContent = text
    caption.classList.add('is-visible')
    if (hideAfter) ts.timers.push(setTimeout(function () {
      if (transitionState === ts) caption.classList.remove('is-visible')
    }, hideAfter))
  }

  function clearTimers(s) {
    for (var i = 0; i < s.timers.length; i++) clearTimeout(s.timers[i])
    s.timers = []
  }

  /* Wallpaper Engine draws behind the app shell and publishes
     body[data-we-wallpaper] while a wallpaper is active. When both plugins are
     present, trade the opaque ink ground for a dark frosted pane so the current
     wallpaper glows through the opening. No dependency, no polling; if the
     marker or backdrop-filter is unavailable we keep the normal cover. */
  function syncWallpaperLink(s) {
    if (!s || !s.root) return
    var linked = false
    try {
      linked = !!s.cfg.wallpaperLink && !!(document.body && document.body.hasAttribute('data-we-wallpaper'))
    } catch (e) { linked = false }
    s.root.classList.toggle('fl-wallpaper-linked', linked)
  }

  function destroy(s) {
    if (!s) return
    clearTimers(s)
    if (s.leaveTimer) { clearTimeout(s.leaveTimer); s.leaveTimer = null }
    if (s.wallpaperObserver) { try { s.wallpaperObserver.disconnect() } catch (e) { /* noop */ } s.wallpaperObserver = null }
    if (s.onKey) document.removeEventListener('keydown', s.onKey, true)
    stopVoice(s)
    titlebar.show()
    if (s.root && s.root.parentNode) s.root.parentNode.removeChild(s.root)
    document.documentElement.classList.remove('fl-lock')
    try {
      if (s.previousOverflow) document.body.style.overflow = s.previousOverflow
      else document.body.style.overflow = ''
    } catch (e) { /* ignore */ }
    window.__DSH_FIRST_LIGHT_RUNNING__ = false
    if (s.previousFocus && s.previousFocus.isConnected && typeof s.previousFocus.focus === 'function') {
      try { s.previousFocus.focus({ preventScroll: true }) } catch (e) { /* ignore */ }
    }
    if (state === s) state = null
    closeAudio(s)
  }

  function finish() {
    var s = state
    if (!s || !s.active) return
    s.active = false
    clearTimers(s)
    if (s.onKey) { document.removeEventListener('keydown', s.onKey, true); s.onKey = null }
    stopVoice(s)
    titlebar.show()
    s.root.classList.add('fl-leaving')
    if (s.reduced) {
      s.leaveTimer = setTimeout(function () { if (state === s) destroy(s) }, 30)
      return
    }
    var wait = Math.max(120, Math.round(680 / s.cfg.speed))
    s.leaveTimer = setTimeout(function () { if (state === s) destroy(s) }, wait)
  }

  function showAudioGate(s) {
    if (!s || !s.active) return
    s.waitingForAudio = true
    s.started = false
    s.root.classList.add('fl-audio-wait', 'fl-awake')
    setStageMeta(s.root, s, STAGES[0])
    var gate = s.root.querySelector('[data-fl-audio-gate]')
    if (gate) gate.hidden = false
    var unlock = s.root.querySelector('[data-fl-action="unlock-audio"]')
    if (unlock) { try { unlock.focus({ preventScroll: true }) } catch (e) { /* noop */ } }
  }

  function unlockAudioFromGate(s) {
    if (!s || !s.waitingForAudio || !s.active) return
    s.audioReady = true
    try { if (s.audioCtx) s.audioCtx.resume() } catch (e) { /* noop */ }
    startTimeline(s)
  }

  function startSilentFromGate(s) {
    if (!s || !s.waitingForAudio || !s.active) return
    s.silent = true
    s.audioReady = false
    startTimeline(s)
  }

  function enterStage(s, index) {
    if (!s || !s.active || state !== s) return
    s.root.classList.add(STAGES[index].cls)
    setStageMeta(s.root, s, STAGES[index])
    if (index === STAGES.length - 1) {
      var enter = s.root.querySelector('[data-fl-action="enter"]')
      if (enter) enter.tabIndex = 0
    }
    playStageAudio(s, index)
  }

  function autoFinish(s) {
    if (!s || !s.active || state !== s) return
    if (!s.reduced && s.cfg.transitionEnabled && String(s.cfg.transitionVideo || '').trim()) {
      if (beginHandoff(s)) return
    }
    finish()
  }

  function startTimeline(s) {
    if (!s || !s.active || state !== s || s.started) return
    s.started = true
    if (s.isInitial) {
      markShown(s.cfg)
      s.isInitial = false
    }
    s.waitingForAudio = false
    s.root.classList.remove('fl-audio-wait')
    var gate = s.root.querySelector('[data-fl-audio-gate]')
    if (gate) gate.hidden = true
    s.root.classList.add(s.audioReady ? 'fl-audio-on' : 'fl-silent')
    if (s.audioReady) { try { if (s.audioCtx && s.audioCtx.state === 'suspended') s.audioCtx.resume() } catch (e) { /* noop */ } }

    var reduced = false
    if (s.cfg.respectReducedMotion) {
      try { reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { reduced = false }
    }
    if (reduced) {
      s.reduced = true
      s.root.classList.add('fl-reduced', 'fl-awake', 'fl-weave', 'fl-link', 'fl-ready')
      setStageMeta(s.root, s, STAGES[3])
      setText(s.root, 'enterLabel', '进入工作台')
      setText(s.root, 'ctaNote', '按 Enter 或点击，启程。')
      var enter = s.root.querySelector('[data-fl-action="enter"]')
      if (enter) enter.tabIndex = 0
      playStageAudio(s, 3)
      return
    }

    if (s.cfg.soundEffects) playSfx(s, 'ignite')
    for (var i = 0; i < TIMELINE.length; i++) {
      (function (index) {
        s.timers.push(setTimeout(function () { enterStage(s, index) }, Math.round(TIMELINE[index] / s.cfg.speed)))
      })(i)
    }
    s.timers.push(setTimeout(function () { autoFinish(s) }, Math.round((TIMELINE[3] + READY_HOLD) / s.cfg.speed)))
  }

  function prepareAudio(s) {
    if (!audioRequested(s.cfg)) {
      s.audioReady = false
      startTimeline(s)
      return
    }
    var ctx = initAudioContext(s)
    if (!ctx) {
      s.audioReady = false
      startTimeline(s)
      return
    }
    s.audioReady = false
    var decided = false
    function settle(ok) {
      if (decided || state !== s || !s.active) return
      decided = true
      if (ok && ctx.state === 'running') {
        s.audioReady = true
        startTimeline(s)
      } else {
        showAudioGate(s)
      }
    }
    try {
      var resumed = ctx.resume()
      if (resumed && resumed.then) resumed.then(function () { settle(ctx.state === 'running') }).catch(function () { settle(ctx.state === 'running') })
      else settle(ctx.state === 'running')
      setTimeout(function () { settle(ctx.state === 'running') }, 400)
    } catch (e) { settle(ctx.state === 'running') }
  }

  function buildTransitionMarkup() {
    return [
      '<video class="fl-transition-video" muted playsinline preload="auto" aria-hidden="true"></video>',
      '<span class="fl-transition-shade" aria-hidden="true"></span>',
      '<button class="fl-transition-skip" type="button" data-fl-transition-skip aria-label="跳过转场">跳过 <span>/</span> SKIP <kbd>ESC</kbd></button>',
      '<div class="fl-transition-caption" data-fl-transition-caption role="status" aria-live="polite"></div>'
    ].join('')
  }

  function detachOpening(s) {
    clearTimers(s)
    if (s.leaveTimer) { clearTimeout(s.leaveTimer); s.leaveTimer = null }
    if (s.wallpaperObserver) { try { s.wallpaperObserver.disconnect() } catch (e) { /* noop */ } s.wallpaperObserver = null }
    if (s.onKey) { document.removeEventListener('keydown', s.onKey, true); s.onKey = null }
    stopVoice(s)
    if (s.root && s.root.parentNode) s.root.parentNode.removeChild(s.root)
    s.root = null
    if (state === s) state = null
  }

  function beginHandoff(s) {
    if (!s || !s.active || !s.cfg.transitionEnabled || !String(s.cfg.transitionVideo || '').trim()) return false
    s.active = false
    clearTimers(s)
    if (s.leaveTimer) { clearTimeout(s.leaveTimer); s.leaveTimer = null }
    if (s.onKey) { document.removeEventListener('keydown', s.onKey, true); s.onKey = null }
    if (s.wallpaperObserver) { try { s.wallpaperObserver.disconnect() } catch (e) { /* noop */ } s.wallpaperObserver = null }
    stopVoice(s)

    var layer = document.createElement('div')
    layer.id = 'dsh-first-light-transition'
    layer.className = 'fl-transition'
    layer.tabIndex = -1
    layer.setAttribute('role', 'dialog')
    layer.setAttribute('aria-modal', 'true')
    layer.setAttribute('aria-label', 'DeepSeek 视觉转场')
    layer.setAttribute('data-we-surface-preserve', '')
    layer.innerHTML = buildTransitionMarkup()
    document.body.appendChild(layer)
    var video = layer.querySelector('video')
    if (video) video.src = ROUTE_BASE + '/transition?t=' + Date.now()

    var ts = {
      layer: layer,
      video: video,
      active: true,
      leaving: false,
      cfg: s.cfg,
      audioReady: !!(s.audioReady && !s.silent),
      silent: !!s.silent,
      audioCtx: s.audioCtx || null,
      audioMaster: s.audioMaster || null,
      voice: null,
      voiceLine: 0,
      timers: [],
      leaveTimer: null,
      onKey: null,
      previousFocus: s.previousFocus,
      previousOverflow: s.previousOverflow
    }
    s.audioCtx = null
    s.audioMaster = null
    transitionState = ts
    titlebar.hide()
    try { layer.focus({ preventScroll: true }) } catch (e) { /* noop */ }

    var skip = layer.querySelector('[data-fl-transition-skip]')
    if (skip) skip.addEventListener('click', function () { endTransition(ts) })
    ts.onKey = function (event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Tab') {
        event.preventDefault()
        if (skip) { try { skip.focus({ preventScroll: true }) } catch (e) { /* noop */ } }
        return
      }
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        endTransition(ts)
      }
    }
    document.addEventListener('keydown', ts.onKey, true)
    if (ts.audioReady) layer.classList.add('fl-audio-on')

    function videoEnded() { if (transitionState === ts) endTransition(ts) }
    function videoFailed() { if (transitionState === ts) endTransition(ts, true) }
    if (video) {
      video.addEventListener('ended', videoEnded)
      video.addEventListener('error', videoFailed)
    }

    if (ts.audioReady && ts.cfg.soundEffects) playSfx(ts, 'handoff')
    ts.timers.push(setTimeout(function () { playTransitionCue(ts, 5, 'J.A.R.V.I.S.  /  Transitioning to visual mode.', 2600) }, 260))
    ts.timers.push(setTimeout(function () { playTransitionCue(ts, 6, 'J.A.R.V.I.S.  /  Welcome to DeepSeek. Professional mode is online.', 4900) }, 4800))
    ts.timers.push(setTimeout(function () { playTransitionCue(ts, 7, 'J.A.R.V.I.S.  /  Everything is ready. Enjoy your session.', 3200) }, 11200))
    if (ts.audioReady && ts.cfg.soundEffects) {
      ts.timers.push(setTimeout(function () { if (transitionState === ts) playSfx(ts, 'pulse') }, 4700))
      ts.timers.push(setTimeout(function () { if (transitionState === ts) playSfx(ts, 'outro') }, 14300))
    }
    ts.timers.push(setTimeout(function () { if (transitionState === ts) endTransition(ts) }, 28000))

    try {
      var playing = video && video.play()
      if (playing && playing.catch) playing.catch(videoFailed)
    } catch (e) { videoFailed() }

    try { s.root.setAttribute('aria-hidden', 'true') } catch (e) { /* noop */ }
    s.root.classList.add('fl-leaving')
    var fade = Math.max(120, Math.round(680 / s.cfg.speed))
    s.leaveTimer = setTimeout(function () { detachOpening(s) }, fade)
    return true
  }

  function endTransition(ts, immediate) {
    if (!ts || ts.leaving) return
    ts.leaving = true
    ts.active = false
    if (ts.onKey) { document.removeEventListener('keydown', ts.onKey, true); ts.onKey = null }
    clearTimers(ts)
    if (ts.leaveTimer) { clearTimeout(ts.leaveTimer); ts.leaveTimer = null }
    stopVoice(ts)
    try { if (ts.video) ts.video.pause() } catch (e) { /* noop */ }

    function cleanup() {
      try {
        if (ts.video) {
          ts.video.removeAttribute('src')
          if (typeof ts.video.load === 'function') ts.video.load()
        }
      } catch (e) { /* noop */ }
      if (ts.layer && ts.layer.parentNode) ts.layer.parentNode.removeChild(ts.layer)
      titlebar.show()
      document.documentElement.classList.remove('fl-lock')
      try {
        if (ts.previousOverflow) document.body.style.overflow = ts.previousOverflow
        else document.body.style.overflow = ''
      } catch (e) { /* noop */ }
      window.__DSH_FIRST_LIGHT_RUNNING__ = false
      if (ts.previousFocus && ts.previousFocus.isConnected && typeof ts.previousFocus.focus === 'function') {
        try { ts.previousFocus.focus({ preventScroll: true }) } catch (e) { /* noop */ }
      }
      if (transitionState === ts) transitionState = null
      closeAudio(ts)
    }
    if (immediate) { cleanup(); return }
    ts.layer.classList.add('fl-transition-leaving')
    ts.leaveTimer = setTimeout(cleanup, 500)
  }

  function start(rawConfig, isInitial) {
    if (transitionState && transitionState.active) return false
    if (state) {
      if (state.active) return false
      destroy(state)
    }
    if (!document.body) return false
    var cfg = normalize(rawConfig)
    var root = document.getElementById(ROOT_ID)
    if (!root) {
      root = document.createElement('div')
      root.id = ROOT_ID
      document.body.appendChild(root)
    }
    var previousFocus = document.activeElement
    var previousOverflow = document.body.style.overflow || ''
    var s = {
      root: root,
      cfg: cfg,
      active: true,
      stage: -1,
      timers: [],
      leaveTimer: null,
      onKey: null,
      previousFocus: previousFocus && previousFocus !== document.body ? previousFocus : null,
      previousOverflow: previousOverflow,
      reduced: false,
      wallpaperObserver: null,
      started: false,
      waitingForAudio: false,
      audioReady: false,
      silent: false,
      audioCtx: null,
      audioMaster: null,
      voice: null,
      voiceLine: 0,
      isInitial: !!isInitial
    }
    state = s
    try {
      root.className = 'fl-root'
      root.dataset.palette = cfg.palette
      root.dataset.stage = 'spark'
      root.innerHTML = buildMarkup()
      root.setAttribute('role', 'dialog')
      root.setAttribute('aria-modal', 'true')
      root.setAttribute('aria-label', 'FIRST LIGHT，DeepSeek Harness 开机画面')
      root.setAttribute('data-we-surface-preserve', '')
      root.tabIndex = -1
      root.style.setProperty('--fl-unit', (1 / cfg.speed).toFixed(4) + 's')

      setText(root, 'headlineA', cfg.headlineA)
      setText(root, 'headlineB', cfg.headlineB)
      setText(root, 'name', cfg.name)
      setText(root, 'version', window.__DSH_FIRST_LIGHT_VERSION__ || '1.2.0')
      if (cfg.transitionEnabled && String(cfg.transitionVideo || '').trim()) {
        setText(root, 'enterLabel', '继续 · 下一幕')
        setText(root, 'ctaNote', '按 Enter 继续 · Esc 跳过')
      }
      var longestLine = Math.max(Array.from(cfg.headlineA).length, Array.from(cfg.headlineB).length)
      if (longestLine > 10) root.classList.add('fl-headline-xlong')
      else if (longestLine > 6) root.classList.add('fl-headline-long')
      var skip = root.querySelector('[data-fl-action="skip"]')
      var enter = root.querySelector('[data-fl-action="enter"]')
      var unlockBtn = root.querySelector('[data-fl-action="unlock-audio"]')
      var silentBtn = root.querySelector('[data-fl-action="silent-start"]')
      if (skip) {
        if (!cfg.showSkip) skip.hidden = true
        skip.addEventListener('click', finish)
      }
      if (enter) enter.addEventListener('click', function () { autoFinish(s) })
      if (unlockBtn) unlockBtn.addEventListener('click', function () { unlockAudioFromGate(s) })
      if (silentBtn) silentBtn.addEventListener('click', function () { startSilentFromGate(s) })

      s.onKey = function (event) {
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === 'Tab') {
          event.preventDefault()
          var candidates = root.querySelectorAll('button')
          var available = []
          for (var b = 0; b < candidates.length; b++) {
            if (candidates[b].disabled || candidates[b].hidden || candidates[b].tabIndex < 0) continue
            if (candidates[b].getClientRects && candidates[b].getClientRects().length === 0) continue
            if (s.waitingForAudio) {
              var action = candidates[b].getAttribute('data-fl-action')
              if (action !== 'unlock-audio' && action !== 'silent-start') continue
            }
            available.push(candidates[b])
          }
          if (!available.length) {
            try { root.focus({ preventScroll: true }) } catch (e) { /* noop */ }
            return
          }
          var current = available.indexOf(document.activeElement)
          var next
          if (event.shiftKey) next = available[current <= 0 ? available.length - 1 : current - 1]
          else next = available[(current < 0 || current >= available.length - 1) ? 0 : current + 1]
          try { next.focus({ preventScroll: true }) } catch (e) { /* noop */ }
          return
        }
        if (s.waitingForAudio) {
          if (event.key === 'Escape') { event.preventDefault(); finish(); return }
          if (event.key === 'Enter' || event.key === ' ') {
            var active = document.activeElement
            if (active && active.tagName === 'BUTTON' && root.contains(active) && active.tabIndex >= 0) return
            event.preventDefault()
            unlockAudioFromGate(s)
            return
          }
          return
        }
        if (event.key === 'Escape') {
          event.preventDefault()
          finish()
          return
        }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          if (s.stage === STAGES.length - 1) autoFinish(s)
          else finish()
        }
      }
      document.addEventListener('keydown', s.onKey, true)
      syncWallpaperLink(s)
      if (cfg.wallpaperLink && typeof MutationObserver === 'function') {
        try {
          s.wallpaperObserver = new MutationObserver(function () { syncWallpaperLink(s) })
          s.wallpaperObserver.observe(document.body, { attributes: true, attributeFilter: ['data-we-wallpaper'] })
        } catch (e) { s.wallpaperObserver = null }
      }

      document.documentElement.classList.add('fl-lock')
      document.body.style.overflow = 'hidden'
      window.__DSH_FIRST_LIGHT_RUNNING__ = true
      titlebar.hide()
      try { root.focus({ preventScroll: true }) } catch (e) { /* focus options unsupported */ }

      prepareAudio(s)
      return true
    } catch (err) {
      try { console.warn('[dsh-first-light] opening failed, releasing page.', err) } catch (e) { /* ignore */ }
      window.__DSH_FIRST_LIGHT_FAILED__ = true
      destroy(s)
      return false
    }
  }

  window.__DSH_FIRST_LIGHT_API__ = {
    replay: function (config) {
      if (transitionState && transitionState.active) return false
      var base = window.__DSH_FIRST_LIGHT__ && typeof window.__DSH_FIRST_LIGHT__ === 'object' ? window.__DSH_FIRST_LIGHT__ : {}
      var next = {}
      if (config && typeof config === 'object') {
        for (var k in config) if (Object.prototype.hasOwnProperty.call(config, k)) next[k] = config[k]
      }
      for (var b in base) if (Object.prototype.hasOwnProperty.call(base, b) && next[b] === undefined) next[b] = base[b]
      return start(next, false)
    },
    skip: function () {
      if (transitionState && transitionState.active) endTransition(transitionState)
      else finish()
    },
    active: function () { return !!((state && state.active) || (transitionState && transitionState.active)) },
    status: function () {
      if (transitionState) return { phase: 'transition', active: transitionState.active, audioReady: transitionState.audioReady, voice: transitionState.voiceLine || 0 }
      if (state) return { phase: state.waitingForAudio ? 'audio-gate' : 'opening', active: state.active, started: !!state.started, audioReady: !!state.audioReady, silent: !!state.silent, voice: state.voiceLine || 0, stage: state.stage }
      return { phase: 'idle' }
    }
  }

  try {
    var initial = normalize(window.__DSH_FIRST_LIGHT__ || {})
    if (shouldPlay(initial)) {
      start(initial, true)
    } else {
      var stale = document.getElementById(ROOT_ID)
      if (stale && stale.parentNode) stale.parentNode.removeChild(stale)
      document.documentElement.classList.remove('fl-lock')
      window.__DSH_FIRST_LIGHT_RUNNING__ = false
      window.__DSH_FIRST_LIGHT_SKIPPED__ = true
    }
  } catch (err) {
    try {
      var bad = document.getElementById(ROOT_ID)
      if (bad && bad.parentNode) bad.parentNode.removeChild(bad)
      document.documentElement.classList.remove('fl-lock')
      if (document.body) document.body.style.overflow = ''
      window.__DSH_FIRST_LIGHT_RUNNING__ = false
      window.__DSH_FIRST_LIGHT_FAILED__ = true
      console.warn('[dsh-first-light] boot failed, releasing page.', err)
    } catch (e) { /* absolute last resort */ }
  }
})()
