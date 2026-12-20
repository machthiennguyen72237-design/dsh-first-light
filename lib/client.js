/**
 * dsh-first-light — browser half: the “开机画面” settings section.
 * Hand-authored ModuleLoader bundle; no build step or runtime dependencies.
 */
window.__ModuleLoader__.load({
  id: 'dsh-first-light',
  factory: function (require) {
    var React = require('react')
    var h = React.createElement
    var NS = 'dsh-first-light'
    var API = '/dsh-first-light/config'
    var ROUTE_BASE = '/dsh-first-light'
    var ROOT_ID = 'dsh-first-light-root'

    function readFlag(store, key) {
      try {
        var area = window[store]
        return area ? area.getItem(key) : null
      } catch (e) { return null }
    }

    function localDateKey() {
      var d = new Date()
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    }

    function cleanClientBoot() {
      try {
        var root = document.getElementById(ROOT_ID)
        if (root && root.parentNode) root.parentNode.removeChild(root)
        document.documentElement.classList.remove('fl-lock')
        if (document.body) document.body.style.overflow = ''
      } catch (e) { /* fallback cleanup must never throw */ }
    }

    /**
     * Some Desktop carriers deliver index.html without running tapIndex transforms.
     * The browser half then loads the same FIRST LIGHT style and runtime from the
     * authenticated Host routes and plays once. The runtime is loaded even when
     * today's opening is not due, so Preview opening in Settings still works.
     */
    function selfBoot() {
      try {
        if (typeof window === 'undefined' || typeof document === 'undefined') return
        if (!document.body) {
          document.addEventListener('DOMContentLoaded', selfBoot, { once: true })
          return
        }
        if (window.__DSH_FIRST_LIGHT_RUNTIME__ || window.__DSH_FIRST_LIGHT_BOOT__ || document.getElementById(ROOT_ID)) return
        window.__DSH_FIRST_LIGHT_BOOT__ = 'client'
        fetch(API, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
          .then(function (response) {
            if (!response.ok) throw new Error('settings request failed: HTTP ' + response.status)
            return response.json()
          })
          .then(function (data) {
            if (!data || data.ok !== true || !data.config) throw new Error('invalid settings response')
            var cfg = data.config
            window.__DSH_FIRST_LIGHT__ = cfg
            if (data.version) window.__DSH_FIRST_LIGHT_VERSION__ = String(data.version)
            var play = cfg.enabled !== false
            if (play && cfg.mode === 'session' && readFlag('sessionStorage', 'dsh-first-light:shown') === '1') play = false
            if (play && cfg.mode === 'daily' && readFlag('localStorage', 'dsh-first-light:day') === localDateKey()) play = false
            return Promise.all([
              fetch(ROUTE_BASE + '/runtime.css', { credentials: 'same-origin', cache: 'no-store' }),
              fetch(ROUTE_BASE + '/runtime.js', { credentials: 'same-origin', cache: 'no-store' })
            ]).then(function (responses) {
              if (!responses[0].ok || !responses[1].ok) throw new Error('opening assets failed: HTTP ' + responses[0].status + '/' + responses[1].status)
              return Promise.all([responses[0].text(), responses[1].text()])
            }).then(function (assets) {
              if (window.__DSH_FIRST_LIGHT_RUNTIME__ || document.getElementById(ROOT_ID)) return
              var style = document.createElement('style')
              style.id = 'dsh-first-light-client-style'
              style.textContent = assets[0]
              ;(document.head || document.documentElement).appendChild(style)
              if (play) {
                var root = document.createElement('div')
                root.id = ROOT_ID
                root.className = 'fl-root'
                root.dataset.palette = cfg.palette === 'ember' ? 'ember' : 'abyss'
                document.body.appendChild(root)
                document.documentElement.classList.add('fl-lock')
                document.body.style.overflow = 'hidden'
              }
              var script = document.createElement('script')
              script.id = 'dsh-first-light-client-runtime'
              script.textContent = assets[1]
              ;(document.head || document.documentElement).appendChild(script)
              if (script.parentNode) script.parentNode.removeChild(script)
              if (play && window.__DSH_FIRST_LIGHT_RUNNING__ !== true) {
                cleanClientBoot()
                window.__DSH_FIRST_LIGHT_FAILED__ = true
              }
            })
          })
          .catch(function (err) {
            window.__DSH_FIRST_LIGHT_FAILED__ = true
            cleanClientBoot()
            try { console.warn('[dsh-first-light] browser fallback could not start:', err) } catch (e) { /* noop */ }
          })
      } catch (e) {
        window.__DSH_FIRST_LIGHT_FAILED__ = true
        cleanClientBoot()
      }
    }

    var EN = {
      nav: 'Startup screen',
      overline: 'FIRST LIGHT',
      title: 'A little light before you begin',
      intro: 'FIRST LIGHT opens with an original beacon emblem, a four-beat story and a synthesized J.A.R.V.I.S.-style voice, then steps aside for your workspace. An optional local transition film can follow. Nothing is downloaded, and Escape always skips.',
      version: 'v',
      groupPlay: 'Opening',
      enabled: 'Enable the opening',
      enabledHint: 'When off, DSH opens straight to the workspace.',
      modeLabel: 'When it appears',
      modeHint: 'Session memory lives in this browser tab and never touches your conversations.',
      modeSession: 'Once per browser session',
      modeAlways: 'Every page open',
      modeDaily: 'Once per day',
      speedLabel: 'Pace',
      speedHint: '0.60× is slow · 1.00× is tuned · 1.70× is brisk.',
      showSkip: 'Show the skip button',
      showSkipHint: 'Escape still skips when the button is hidden.',
      respectRM: 'Respect reduced motion',
      respectRMHint: 'When your system asks for less motion, show the finished still and wait for Enter, a click, or Escape.',
      groupLight: 'Light',
      paletteLabel: 'Palette',
      paletteHint: 'Both palettes share the same composition and motion.',
      paletteAbyss: 'Aurora',
      paletteAbyssHint: 'Deep ink, sea-glass mint, ember gold.',
      paletteEmber: 'Ember',
      paletteEmberHint: 'Burnt umber, amber, coral.',
      groupLink: 'Wallpaper Engine',
      wallpaperLink: 'Wallpaper-aware glass',
      wallpaperLinkHint: 'When Wallpaper Engine is showing a wallpaper, the opening becomes a dark frosted pane so your wallpaper glows through. With no wallpaper active, the normal ink ground stays.',
      groupAudio: 'Voice & sound',
      sfxLabel: 'Interface sound effects',
      sfxHint: 'Original Web Audio chimes, ticks and whooshes generated in the browser. No audio files are used for these.',
      voiceLabel: 'J.A.R.V.I.S. voice',
      voiceHint: 'Original British female butler-style synthesized lines (en-GB-Hollie neural voice) timed to the four beats and the transition. Not an actor recording or a film clip. Turning this off mutes only the spoken voice; the scripted English subtitle lines remain visible.',
      volumeLabel: 'Volume',
      groupTransition: 'Transition film',
      transitionEnabled: 'Play a transition film after the opening',
      transitionEnabledHint: 'After the final beat, fade into a local video before returning to the workspace. Esc or Enter skips immediately; a missing or unplayable file falls straight through.',
      transitionPath: 'Local video path',
      transitionPathHint: 'Absolute path on this computer. Desktop uses VP9 WebM reliably; an H.264 MP4 may not decode in Electron. The file is served only by the authenticated local Host and is never uploaded.',
      transitionPathPlaceholder: 'C:\\path\\to\\intro.webm',
      videoFound: 'File found',
      videoMissing: 'File not found — the transition will be skipped.',
      videoExtension: 'Unsupported extension — use .webm or .mp4.',
      jumpLabel: 'Jump to a group',
      groupWords: 'Words',
      nameLabel: 'Your name',
      nameHint: 'Used in the final greeting. Up to 24 characters.',
      headlineALabel: 'Headline · line one',
      headlineBLabel: 'Headline · line two',
      headlineHint: 'Up to 14 characters per line. Longer lines scale down automatically.',
      loadError: 'Could not load settings',
      retry: 'Retry',
      loading: 'Loading settings…',
      fileLabel: 'Settings file',
      save: 'Save settings',
      saving: 'Saving…',
      saved: 'Saved. It will be used the next time the opening plays. Choose Preview opening to see it now.',
      saveError: 'Could not save',
      reset: 'Restore defaults',
      resetting: 'Restoring…',
      resetDone: 'Defaults restored and saved. They will apply the next time the opening plays.',
      resetError: 'Could not restore defaults',
      confirmReset: 'Confirm restore',
      cancel: 'Cancel',
      preview: 'Preview opening',
      previewStarted: 'Preview started. You will return here when it ends.',
      previewUnavailable: 'The opening runtime is not present on this page. Refresh DSH and try again.',
      reload: 'Reload page',
      previewBusy: 'The opening is already playing.',
      previewError: 'Could not start the preview',
      unsaved: 'Unsaved changes',
      allSaved: 'All changes saved',
      closeOpening: 'Hold',
      scale: '×'
    }

    var ZH = {
      nav: '开机画面',
      overline: 'FIRST LIGHT',
      title: '启程之前，先有一束光',
      intro: 'FIRST LIGHT 用一枚原创的星标信号、四拍短叙事与 J.A.R.V.I.S. 风格语音，把舞台交还给你的工作台。可选本机转场视频；无外部下载，Esc 随时可以跳过。',
      version: 'v',
      groupPlay: '播放',
      enabled: '启用开机画面',
      enabledHint: '关闭后，打开或刷新 DSH 都会直接进入工作台。',
      modeLabel: '出现时机',
      modeHint: '“每个浏览器会话”由当前标签页记住，不会写进会话内容。',
      modeSession: '每个浏览器会话一次',
      modeAlways: '每次打开或刷新都播放',
      modeDaily: '每天一次',
      speedLabel: '节奏',
      speedHint: '0.60× 慢放 · 1.00× 原速 · 1.70× 快放',
      showSkip: '显示跳过按钮',
      showSkipHint: '隐藏按钮后，Esc 仍然可以跳过。',
      respectRM: '遵循系统“减少动态效果”',
      respectRMHint: '系统要求减少动态效果时，直接呈现完整静帧，等你按 Enter、点击或 Esc 后再进入。',
      groupLight: '光色',
      paletteLabel: '主题光色',
      paletteHint: '两套光色共用同一画面结构与动效。',
      paletteAbyss: '极光',
      paletteAbyssHint: '深海墨色、海玻璃青、余烬金。',
      paletteEmber: '余烬',
      paletteEmberHint: '焦褐、琥珀、珊瑚红。',
      groupLink: '壁纸引擎联动',
      wallpaperLink: '壁纸引擎联动',
      wallpaperLinkHint: '检测到 Wallpaper Engine 正在显示壁纸时，开机画面会换成深色磨砂玻璃底板，让壁纸透出来；没有壁纸时保持原来的墨色背景。',
      groupAudio: '语音与音效',
      sfxLabel: '界面音效',
      sfxHint: '由浏览器 Web Audio 现场合成的钟声、脉冲与过渡呼啸声，不使用音频文件。',
      voiceLabel: 'J.A.R.V.I.S. 语音',
      voiceHint: '原创英式女声管家风合成语音（en-GB-Hollie 神经音色），按四拍与转场节奏播放；不是电影演员录音或片段。关闭后只静音语音，英文台词字幕仍保留。',
      volumeLabel: '音量',
      groupTransition: '转场视频',
      transitionEnabled: '播完开机画面后播放转场视频',
      transitionEnabledHint: '终幕结束后淡入本机转场视频，再回到工作台。按 Esc / Enter 可随时直接跳过；文件缺失或无法解码时会自动直接放行。',
      transitionPath: '本机视频路径',
      transitionPathHint: '本机绝对路径。桌面端优先使用 VP9 WebM；H.264 的 MP4 在 Electron 里可能无法解码。文件只通过需要认证的本机 Host 提供，不会上传。',
      transitionPathPlaceholder: 'C:\\路径\\intro.webm',
      videoFound: '文件已找到',
      videoMissing: '找不到视频文件——转场会被跳过。',
      videoExtension: '扩展名不受支持——请使用 .webm 或 .mp4。',
      jumpLabel: '跳转到分组',
      groupWords: '文字',
      nameLabel: '称呼',
      nameHint: '出现在最后一幕的问候里，最多 24 个字符。',
      headlineALabel: '主标题 · 第一行',
      headlineBLabel: '主标题 · 第二行',
      headlineHint: '每行最多 14 个字符；较长文字会自动缩小。',
      loadError: '读取设置失败',
      retry: '重试',
      loading: '正在读取设置…',
      fileLabel: '设置文件',
      save: '保存设置',
      saving: '保存中…',
      saved: '已保存。下次播放开机画面时生效；点「预览开机画面」可以立即查看。',
      saveError: '保存失败',
      reset: '恢复默认',
      resetting: '恢复中…',
      resetDone: '已恢复默认并保存；下次播放开机画面时生效。',
      resetError: '恢复默认失败',
      confirmReset: '确认恢复默认',
      cancel: '取消',
      preview: '预览开机画面',
      previewStarted: '预览已开始，播放结束后会回到这里。',
      previewUnavailable: '当前页面没有可用的开机画面运行时，请刷新 DSH 后再试。',
      reload: '刷新页面',
      previewBusy: '开机画面正在播放。',
      previewError: '无法开始预览',
      unsaved: '有未保存的修改',
      allSaved: '已全部保存',
      closeOpening: '按住',
      scale: '倍'
    }

    var CSS = [
      '.fl-set-root{width:100%;max-width:700px;display:flex;flex-direction:column;gap:16px;box-sizing:border-box;color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.55}',
      '.fl-set-root *,.fl-set-root *::before,.fl-set-root *::after{box-sizing:border-box}',
      '.fl-set-root h2,.fl-set-root h3,.fl-set-root p{margin:0;padding:0}',
      '.fl-set-root button,.fl-set-root input,.fl-set-root select{font-family:inherit}',
      '.fl-set-hero{display:flex;align-items:flex-start;gap:15px;padding:4px 2px 4px}',
      '.fl-set-mark{flex:0 0 auto;width:48px;height:48px;display:grid;place-items:center;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary)}',
      '.fl-set-overline{font:600 10px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.14em;color:var(--dsw-alias-brand-primary)}',
      '.fl-set-title{margin-top:5px!important;font-size:20px;line-height:1.35;font-weight:650;letter-spacing:-.02em;color:var(--dsw-alias-label-primary)}',
      '.fl-set-intro{max-width:610px;margin-top:7px!important;font-size:12.5px;line-height:1.75;color:var(--dsw-alias-label-secondary)}',
      '.fl-set-group{border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);overflow:hidden;scroll-margin-top:92px}',
      '.fl-set-groupTitle{margin:0;padding:11px 16px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:10.5px;font-weight:650;letter-spacing:.1em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}',
      '.fl-set-groupBody{display:flex;flex-direction:column}',
      '.fl-set-row{display:flex;align-items:flex-start;justify-content:space-between;gap:22px;padding:14px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.fl-set-row:last-child{border-bottom:0}',
      '.fl-set-rowText{display:flex;flex-direction:column;gap:3px;min-width:0}',
      '.fl-set-label{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.fl-set-hint{font-size:11px;line-height:1.65;color:var(--dsw-alias-label-secondary);opacity:.8}',
      '.fl-set-field{display:flex;flex-direction:column;gap:7px;padding:14px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      '.fl-set-field:last-child{border-bottom:0}',
      '.fl-set-fieldHead{display:flex;flex-direction:column;gap:3px}',
      '.fl-set-input,.fl-set-select{width:100%;height:36px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:1.3;padding:7px 11px;outline:none;transition:border-color .18s ease,box-shadow .18s ease}',
      '.fl-set-input::placeholder{color:var(--dsw-alias-label-secondary);opacity:.65}',
      '.fl-set-input:hover,.fl-set-select:hover{border-color:var(--dsw-alias-brand-primary)}',
      '.fl-set-input:focus,.fl-set-select:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent)}',
      '.fl-set-input[readonly]{opacity:.72}',
      '.fl-set-grid2{display:grid;grid-template-columns:1fr 1fr;gap:0}',
      '.fl-set-grid2>.fl-set-field{border-bottom:0}',
      '.fl-set-grid2>.fl-set-field:first-child{border-right:1px solid var(--dsw-alias-border-l1)}',
      '.fl-set-inlineHint{padding:0 16px 14px;font-size:11px;line-height:1.65;color:var(--dsw-alias-label-secondary);opacity:.8}',
      '.fl-set-switch{flex:0 0 auto;position:relative;width:38px;height:22px;margin-top:2px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;transition:background-color .2s ease,border-color .2s ease}',
      '.fl-set-switch:hover{border-color:var(--dsw-alias-brand-primary)}',
      '.fl-set-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}',
      '.fl-set-switch.isOn{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary)}',
      '.fl-set-knob{position:absolute;top:2px;left:2px;display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-label-secondary);transition:transform .22s cubic-bezier(.2,.8,.2,1),background-color .2s ease}',
      '.fl-set-switch.isOn .fl-set-knob{transform:translateX(16px);background:var(--dsw-alias-bg-base)}',
      '.fl-set-rangeRow{display:flex;align-items:center;gap:12px}',
      '.fl-set-range{flex:1 1 auto;min-width:0;accent-color:var(--dsw-alias-brand-primary);height:24px;cursor:pointer}',
      '.fl-set-range:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:4px;border-radius:5px}',
      '.fl-set-value{flex:0 0 auto;min-width:58px;text-align:center;padding:4px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:600 11.5px/1.35 ui-monospace,Consolas,monospace;font-variant-numeric:tabular-nums}',
      '.fl-set-palettes{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.fl-set-palette{display:flex;align-items:flex-start;gap:10px;padding:10px 11px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);text-align:left;cursor:pointer;transition:border-color .18s ease,background-color .18s ease,color .18s ease}',
      '.fl-set-palette:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary)}',
      '.fl-set-palette[aria-pressed="true"]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-2))}',
      '.fl-set-palette:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}',
      '.fl-set-swatch{flex:0 0 auto;width:33px;height:33px;border:1px solid rgba(255,255,255,.22);border-radius:50%;position:relative;overflow:hidden}',
      '.fl-set-swatch::after{content:"";position:absolute;inset:7px;border-radius:50%;border:1px solid rgba(255,255,255,.86);box-shadow:0 0 10px rgba(255,255,255,.3)}',
      '.fl-set-swatch-abyss{background:radial-gradient(circle at 28% 24%,#d8fff8 0 4%,#61f0d8 12%,#1c7d7a 36%,#071720 70%)}',
      '.fl-set-swatch-ember{background:radial-gradient(circle at 28% 24%,#fff5dd 0 4%,#ffb65f 12%,#b94f35 38%,#22100b 72%)}',
      '.fl-set-paletteText{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.fl-set-paletteName{font-size:12.5px;font-weight:650;line-height:1.4;color:inherit}',
      '.fl-set-paletteDesc{font-size:10.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);opacity:.85}',
      '.fl-set-actionsWrap{position:sticky;top:-2px;z-index:5;display:flex;flex-direction:column;gap:8px;margin:0 -2px;padding:10px 2px 9px;background:var(--dsw-alias-bg-layer-1);border-top:1px solid var(--dsw-alias-border-l2);border-bottom:1px solid var(--dsw-alias-border-l2)}',
      '.fl-set-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.fl-set-jumps{display:flex;flex-wrap:wrap;gap:6px;margin-top:-5px}',
      '.fl-set-jump{padding:5px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;line-height:1.25;cursor:pointer}',
      '.fl-set-jump:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.fl-set-jump:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.fl-set-videoStatus{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap;padding-top:2px;font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary)}',
      '.fl-set-videoName{font:500 10.5px/1.5 ui-monospace,Consolas,monospace;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}',
      '.fl-set-videoStatus .isOk{color:var(--dsw-alias-state-success-primary)}',
      '.fl-set-videoStatus .isError{color:var(--dsw-alias-state-error-primary)}',
      '.fl-set-btn{display:inline-flex;align-items:center;justify-content:center;min-height:35px;padding:8px 15px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:12.5px;font-weight:600;line-height:1.2;cursor:pointer;transition:background-color .18s ease,border-color .18s ease,color .18s ease,transform .15s ease}',
      '.fl-set-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.fl-set-btn:active:not(:disabled){transform:translateY(1px)}',
      '.fl-set-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}',
      '.fl-set-btn:disabled{opacity:.52;cursor:default}',
      '.fl-set-btnPrimary{border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}',
      '.fl-set-btnPrimary:hover:not(:disabled){border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);opacity:.9}',
      '.fl-set-btnAccent{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.fl-set-btnDanger{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}',
      '.fl-set-btnDanger:hover:not(:disabled){border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary);opacity:.86}',
      '.fl-set-footline{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;min-height:18px;font-size:11px;line-height:1.5}',
      '.fl-set-footline>span:first-child{color:var(--dsw-alias-label-secondary);opacity:.85}',
      '.fl-set-footline>span:first-child.isDirty{color:var(--dsw-alias-state-warn-primary);opacity:1;font-weight:600}',
      '.fl-set-notice{color:var(--dsw-alias-state-success-primary)}',
      '.fl-set-notice.isError{color:var(--dsw-alias-state-error-primary)}',
      '.fl-set-noticeWrap{display:inline-flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}',
      '.fl-set-reload{padding:3px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-weight:600;cursor:pointer}',
      '.fl-set-reload:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.fl-set-reload:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}',
      '.fl-set-fileLine{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:10.5px;color:var(--dsw-alias-label-secondary);opacity:.82}',
      '.fl-set-file{padding:2px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-2);font:10px/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}',
      '.fl-set-stateCard{border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);padding:18px 16px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}',
      '.fl-set-stateText{font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary)}',
      '.fl-set-stateText.isError{color:var(--dsw-alias-state-error-primary)}',
      '.fl-set-spinner{display:inline-block;width:12px;height:12px;margin-right:8px;border:1.5px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;vertical-align:-2px;animation:fl-set-spin .9s linear infinite}',
      '@keyframes fl-set-spin{to{transform:rotate(360deg)}}',
      '@media (max-width:560px){.fl-set-hero{gap:11px}.fl-set-mark{width:40px;height:40px;border-radius:11px}.fl-set-title{font-size:18px}.fl-set-row{gap:12px;padding:13px 13px}.fl-set-field{padding:13px 13px}.fl-set-grid2{grid-template-columns:1fr}.fl-set-grid2>.fl-set-field:first-child{border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1)}.fl-set-inlineHint{padding:0 13px 13px}.fl-set-groupTitle{padding-left:13px;padding-right:13px}.fl-set-palettes{grid-template-columns:1fr}}',
      '@media (prefers-reduced-motion:reduce){.fl-set-root *{animation:none!important;transition:none!important}}'
    ].join('')

    function useTranslate(locale) {
      var pair = React.useState(0)
      var setTick = pair[1]
      React.useEffect(function () {
        return locale.subscribe(function () { setTick(function (n) { return n + 1 }) })
      }, [locale])
      return locale.bind(NS)
    }

    function Toggle(props) {
      return h('div', { className: 'fl-set-row' },
        h('div', { className: 'fl-set-rowText' },
          h('span', { className: 'fl-set-label' }, props.label),
          props.hint ? h('span', { className: 'fl-set-hint' }, props.hint) : null
        ),
        h('button', {
          type: 'button',
          role: 'switch',
          'aria-checked': !!props.checked,
          'aria-label': props.label,
          className: 'fl-set-switch' + (props.checked ? ' isOn' : ''),
          onClick: function () { props.onChange(!props.checked) }
        }, h('span', { className: 'fl-set-knob', 'aria-hidden': true }))
      )
    }

    function Field(props) {
      return h('div', { className: 'fl-set-field' },
        h('div', { className: 'fl-set-fieldHead' },
          h('span', { className: 'fl-set-label' }, props.label),
          props.hint ? h('span', { className: 'fl-set-hint' }, props.hint) : null
        ),
        props.children
      )
    }

    function TextInput(props) {
      return h('input', {
        className: 'fl-set-input',
        type: 'text',
        value: props.value == null ? '' : String(props.value),
        placeholder: props.placeholder || '',
        maxLength: props.maxLength || 64,
        spellCheck: false,
        autoComplete: 'off',
        'aria-label': props.label,
        onChange: function (e) { props.onChange(e.target.value) }
      })
    }

    function Select(props) {
      return h('select', {
        className: 'fl-set-select',
        value: props.value,
        'aria-label': props.label,
        onChange: function (e) { props.onChange(e.target.value) }
      }, props.options.map(function (o) { return h('option', { key: o[0], value: o[0] }, o[1]) }))
    }

    function Range(props) {
      return h('div', { className: 'fl-set-rangeRow' },
        h('input', {
          className: 'fl-set-range',
          type: 'range',
          min: props.min,
          max: props.max,
          step: props.step,
          value: props.value,
          'aria-label': props.label,
          onChange: function (e) { props.onChange(Number(e.target.value)) }
        }),
        h('output', { className: 'fl-set-value' }, props.display)
      )
    }

    function PalettePicker(props) {
      var items = [
        { id: 'abyss', name: props.t('paletteAbyss'), desc: props.t('paletteAbyssHint') },
        { id: 'ember', name: props.t('paletteEmber'), desc: props.t('paletteEmberHint') }
      ]
      return h('div', { className: 'fl-set-palettes', role: 'group', 'aria-label': props.label },
        items.map(function (it) {
          var selected = props.value === it.id
          return h('button', {
            key: it.id,
            type: 'button',
            className: 'fl-set-palette',
            'aria-pressed': selected,
            onClick: function () { props.onChange(it.id) }
          },
            h('span', { className: 'fl-set-swatch fl-set-swatch-' + it.id, 'aria-hidden': true }),
            h('span', { className: 'fl-set-paletteText' },
              h('span', { className: 'fl-set-paletteName' }, it.name),
              h('span', { className: 'fl-set-paletteDesc' }, it.desc)
            )
          )
        })
      )
    }

    function Group(props) {
      return h('section', { id: props.id, className: 'fl-set-group' },
        h('h3', { className: 'fl-set-groupTitle' }, props.title),
        h('div', { className: 'fl-set-groupBody' }, props.children)
      )
    }

    function HeroMark() {
      return h('svg', { width: 30, height: 30, viewBox: '0 0 36 36', fill: 'none', 'aria-hidden': true, focusable: false },
        h('circle', { cx: 18, cy: 18, r: 14.5, stroke: 'currentColor', strokeWidth: 1.2, opacity: .6 }),
        h('path', { d: 'M18 3.8L21 13.6L31.6 18L21 22.4L18 32.2L15 22.4L4.4 18L15 13.6Z', stroke: 'currentColor', strokeWidth: 1.45, strokeLinejoin: 'round' }),
        h('path', { d: 'M15 13.5V22.5M21 13.5V22.5M15 18H21', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
        h('circle', { cx: 18, cy: 18, r: 1.2, fill: 'currentColor' })
      )
    }

    function requestJson(method, payload) {
      var opts = {
        method: method,
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      }
      if (payload !== undefined) {
        opts.headers['Content-Type'] = 'application/json'
        opts.body = JSON.stringify(payload)
      }
      return fetch(API, opts).then(function (response) {
        return response.text().then(function (text) {
          var data = null
          try { data = text ? JSON.parse(text) : null } catch (e) { data = null }
          if (!response.ok || !data || data.ok !== true) {
            var message = (data && data.error) ? data.error : ('HTTP ' + response.status)
            throw new Error(message)
          }
          return data
        })
      })
    }

    function num(value, fallback) {
      var n = Number(value)
      return Number.isFinite(n) ? n : fallback
    }

    function baseName(value) {
      var parts = String(value == null ? '' : value).split(/[\\/]/)
      return parts[parts.length - 1] || String(value || '')
    }

    function formatSize(bytes) {
      var n = Number(bytes)
      if (!Number.isFinite(n) || n <= 0) return ''
      if (n >= 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + ' MB'
      return Math.max(1, Math.round(n / 1024)) + ' KB'
    }

    function Panel(props) {
      var locale = props.locale
      var t = useTranslate(locale)
      var stateDraft = React.useState(null)
      var draft = stateDraft[0]
      var setDraft = stateDraft[1]
      var stateMeta = React.useState({ version: '', file: '' })
      var meta = stateMeta[0]
      var setMeta = stateMeta[1]
      var stateLoadError = React.useState(null)
      var loadError = stateLoadError[0]
      var setLoadError = stateLoadError[1]
      var stateBusy = React.useState(null)
      var busy = stateBusy[0]
      var setBusy = stateBusy[1]
      var stateDirty = React.useState(false)
      var dirty = stateDirty[0]
      var setDirty = stateDirty[1]
      var stateNotice = React.useState(null)
      var notice = stateNotice[0]
      var setNotice = stateNotice[1]
      var stateConfirmReset = React.useState(false)
      var confirmReset = stateConfirmReset[0]
      var setConfirmReset = stateConfirmReset[1]
      var stateVideoStatus = React.useState(null)
      var videoStatus = stateVideoStatus[0]
      var setVideoStatus = stateVideoStatus[1]
      var aliveRef = React.useRef(true)

      React.useEffect(function () {
        aliveRef.current = true
        load()
        return function () { aliveRef.current = false }
      }, [])

      function applyResponse(j) {
        setDraft(Object.assign({
          soundEffects: true,
          jarvisVoice: true,
          audioVolume: 0.8,
          transitionEnabled: true,
          transitionVideo: ''
        }, j.config || {}))
        setDirty(false)
        setMeta({
          version: j.version ? String(j.version) : (window.__DSH_FIRST_LIGHT_VERSION__ ? String(window.__DSH_FIRST_LIGHT_VERSION__) : '1.2.0'),
          file: j.file ? String(j.file) : ''
        })
        setVideoStatus(j.transitionVideoStatus || null)
      }

      function load() {
        setLoadError(null)
        requestJson('GET').then(function (j) {
          if (!aliveRef.current) return
          applyResponse(j)
        }).catch(function (e) {
          if (!aliveRef.current) return
          setLoadError(String(e && e.message ? e.message : e))
        })
      }

      function setField(key, value) {
        setDraft(function (prev) { var next = Object.assign({}, prev); next[key] = value; return next })
        setDirty(true)
        setConfirmReset(false)
        if (key === 'transitionVideo') setVideoStatus(null)
        setNotice(null)
      }

      function save() {
        if (!draft || busy) return
        setConfirmReset(false)
        setBusy('save')
        setNotice(null)
        requestJson('POST', { patch: draft }).then(function (j) {
          if (!aliveRef.current) return
          applyResponse(j)
          setNotice({ type: 'ok', key: 'saved' })
        }).catch(function (e) {
          if (!aliveRef.current) return
          setNotice({ type: 'error', text: t('saveError') + ': ' + String(e && e.message ? e.message : e) })
        }).then(function () { if (aliveRef.current) setBusy(null) })
      }

      function restoreDefaults() {
        if (busy) return
        setConfirmReset(false)
        setBusy('reset')
        setNotice(null)
        requestJson('POST', { action: 'reset' }).then(function (j) {
          if (!aliveRef.current) return
          applyResponse(j)
          setNotice({ type: 'ok', key: 'resetDone' })
        }).catch(function (e) {
          if (!aliveRef.current) return
          setNotice({ type: 'error', text: t('resetError') + ': ' + String(e && e.message ? e.message : e) })
        }).then(function () { if (aliveRef.current) setBusy(null) })
      }

      function preview() {
        if (!draft || busy) return
        setConfirmReset(false)
        var api = window.__DSH_FIRST_LIGHT_API__
        if (!api || typeof api.replay !== 'function') {
          setNotice({ type: 'error', key: 'previewUnavailable', reload: true })
          return
        }
        function launch() {
          var started = false
          try { started = api.replay(draft) } catch (e) {
            setNotice({ type: 'error', text: t('previewError') + ': ' + String(e && e.message ? e.message : e) })
            return
          }
          if (started) setNotice({ type: 'ok', key: 'previewStarted' })
          else setNotice({ type: 'error', text: t('previewBusy') })
        }
        var path = String(draft.transitionVideo || '').trim()
        if (draft.transitionEnabled !== false && path) {
          setBusy('validate')
          setNotice(null)
          requestJson('POST', { action: 'validateVideo', transitionVideo: path }).then(function (j) {
            if (!aliveRef.current) return
            setVideoStatus(j.transitionVideoStatus || null)
            if (j.transitionVideoStatus && !j.transitionVideoStatus.ok) {
              setBusy(null)
              var reason = j.transitionVideoStatus.reason
              setNotice({ type: 'error', text: reason === 'extension' ? t('videoExtension') : t('videoMissing') })
              return
            }
            setBusy(null)
            launch()
          }).catch(function (e) {
            if (!aliveRef.current) return
            setBusy(null)
            setNotice({ type: 'error', text: t('previewError') + ': ' + String(e && e.message ? e.message : e) })
          })
        } else {
          launch()
        }
      }

      var version = meta.version || (window.__DSH_FIRST_LIGHT_VERSION__ ? String(window.__DSH_FIRST_LIGHT_VERSION__) : '1.2.0')

      var hero = h('header', { className: 'fl-set-hero' },
        h('div', { className: 'fl-set-mark' }, h(HeroMark)),
        h('div', null,
          h('div', { className: 'fl-set-overline' }, t('overline') + '  /  ' + version),
          h('h2', { className: 'fl-set-title' }, t('title')),
          h('p', { className: 'fl-set-intro' }, t('intro'))
        )
      )

      if (!draft) {
        return h('div', { className: 'fl-set-root' },
          h('style', null, CSS),
          hero,
          h('div', { className: 'fl-set-stateCard' },
            loadError
              ? h(React.Fragment, null,
                  h('div', { className: 'fl-set-stateText isError' }, t('loadError') + ': ' + loadError),
                  h('button', { type: 'button', className: 'fl-set-btn fl-set-btnPrimary', onClick: load }, t('retry'))
                )
              : h('div', { className: 'fl-set-stateText' },
                  h('span', { className: 'fl-set-spinner', 'aria-hidden': true }),
                  t('loading')
                )
          )
        )
      }

      var modeOptions = [
        ['session', t('modeSession')],
        ['always', t('modeAlways')],
        ['daily', t('modeDaily')]
      ]

      var noticeNode = null
      if (notice) {
        noticeNode = h('span', { className: 'fl-set-noticeWrap', role: 'status' },
          h('span', { className: 'fl-set-notice' + (notice.type === 'error' ? ' isError' : '') },
            notice.key ? t(notice.key) : notice.text
          ),
          notice.reload ? h('button', {
            type: 'button',
            className: 'fl-set-reload',
            onClick: function () { window.location.reload() }
          }, t('reload')) : null
        )
      }

      var actionBar = h('div', { className: 'fl-set-actionsWrap' },
        h('div', { className: 'fl-set-actions' },
          h('button', { type: 'button', className: 'fl-set-btn fl-set-btnPrimary', disabled: !!busy || !dirty, onClick: save }, busy === 'save' ? t('saving') : t('save')),
          h('button', { type: 'button', className: 'fl-set-btn fl-set-btnAccent', disabled: !!busy, onClick: preview }, t('preview')),
          confirmReset
            ? h(React.Fragment, null,
                h('button', { type: 'button', className: 'fl-set-btn fl-set-btnDanger', disabled: !!busy, onClick: restoreDefaults }, busy === 'reset' ? t('resetting') : t('confirmReset')),
                h('button', { type: 'button', className: 'fl-set-btn', disabled: !!busy, onClick: function () { setConfirmReset(false) } }, t('cancel'))
              )
            : h('button', { type: 'button', className: 'fl-set-btn', disabled: !!busy, onClick: function () { setConfirmReset(true); setNotice(null) } }, t('reset'))
        ),
        h('div', { className: 'fl-set-footline' },
          h('span', { className: dirty ? 'isDirty' : '' }, dirty ? t('unsaved') : t('allSaved')),
          noticeNode
        )
      )

      var videoStatusNode = null
      var videoPathValue = String(draft.transitionVideo || '').trim()
      if (videoPathValue) {
        var freshStatus = videoStatus && videoStatus.path === videoPathValue ? videoStatus : null
        var statusText = null
        var statusClass = ''
        if (freshStatus) {
          if (freshStatus.ok) {
            statusClass = 'isOk'
            statusText = t('videoFound') + (formatSize(freshStatus.size) ? ' · ' + formatSize(freshStatus.size) : '')
          } else {
            statusClass = 'isError'
            statusText = freshStatus.reason === 'extension' ? t('videoExtension') : t('videoMissing')
          }
        }
        videoStatusNode = h('div', { className: 'fl-set-videoStatus' },
          h('span', { className: 'fl-set-videoName' }, freshStatus ? freshStatus.name : baseName(videoPathValue)),
          statusText ? h('span', { className: statusClass, role: 'status' }, statusText) : null
        )
      }

      function jumpTo(id) {
        try {
          var el = document.getElementById(id)
          if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ block: 'start', behavior: 'smooth' })
        } catch (e) { /* noop */ }
      }
      var jumpItems = [
        ['fl-set-group-play', t('groupPlay')],
        ['fl-set-group-light', t('groupLight')],
        ['fl-set-group-link', t('groupLink')],
        ['fl-set-group-audio', t('groupAudio')],
        ['fl-set-group-transition', t('groupTransition')],
        ['fl-set-group-words', t('groupWords')]
      ]
      var jumpNav = h('nav', { className: 'fl-set-jumps', 'aria-label': t('jumpLabel') },
        jumpItems.map(function (item) {
          return h('button', {
            key: item[0],
            type: 'button',
            className: 'fl-set-jump',
            onClick: function () { jumpTo(item[0]) }
          }, item[1])
        })
      )

      return h('div', { className: 'fl-set-root' },
        h('style', null, CSS),
        hero,
        actionBar,
        jumpNav,
        h(Group, { id: 'fl-set-group-play', title: t('groupPlay') },
          h(Toggle, { label: t('enabled'), hint: t('enabledHint'), checked: !!draft.enabled, onChange: function (v) { setField('enabled', v) } }),
          h(Field, { label: t('modeLabel'), hint: t('modeHint') },
            h(Select, { label: t('modeLabel'), value: draft.mode, options: modeOptions, onChange: function (v) { setField('mode', v) } })
          ),
          h(Field, { label: t('speedLabel'), hint: t('speedHint') },
            h(Range, { label: t('speedLabel'), value: Number(draft.speed) || 1, min: 0.6, max: 1.7, step: 0.05, display: (Number(draft.speed) || 1).toFixed(2) + '×', onChange: function (v) { setField('speed', v) } })
          ),
          h(Toggle, { label: t('showSkip'), hint: t('showSkipHint'), checked: !!draft.showSkip, onChange: function (v) { setField('showSkip', v) } }),
          h(Toggle, { label: t('respectRM'), hint: t('respectRMHint'), checked: !!draft.respectReducedMotion, onChange: function (v) { setField('respectReducedMotion', v) } })
        ),
        h(Group, { id: 'fl-set-group-light', title: t('groupLight') },
          h(Field, { label: t('paletteLabel'), hint: t('paletteHint') },
            h(PalettePicker, { t: t, label: t('paletteLabel'), value: draft.palette, onChange: function (v) { setField('palette', v) } })
          )
        ),
        h(Group, { id: 'fl-set-group-link', title: t('groupLink') },
          h(Toggle, {
            label: t('wallpaperLink'),
            hint: t('wallpaperLinkHint'),
            checked: draft.wallpaperLink !== false,
            onChange: function (v) { setField('wallpaperLink', v) }
          })
        ),
        h(Group, { id: 'fl-set-group-audio', title: t('groupAudio') },
          h(Toggle, {
            label: t('sfxLabel'),
            hint: t('sfxHint'),
            checked: draft.soundEffects !== false,
            onChange: function (v) { setField('soundEffects', v) }
          }),
          h(Toggle, {
            label: t('voiceLabel'),
            hint: t('voiceHint'),
            checked: draft.jarvisVoice !== false,
            onChange: function (v) { setField('jarvisVoice', v) }
          }),
          h(Field, { label: t('volumeLabel') },
            h(Range, {
              label: t('volumeLabel'),
              value: num(draft.audioVolume, 0.8),
              min: 0,
              max: 1,
              step: 0.05,
              display: Math.round(num(draft.audioVolume, 0.8) * 100) + '%',
              onChange: function (v) { setField('audioVolume', v) }
            })
          )
        ),
        h(Group, { id: 'fl-set-group-transition', title: t('groupTransition') },
          h(Toggle, {
            label: t('transitionEnabled'),
            hint: t('transitionEnabledHint'),
            checked: draft.transitionEnabled !== false,
            onChange: function (v) { setField('transitionEnabled', v) }
          }),
          h(Field, { label: t('transitionPath'), hint: t('transitionPathHint') },
            h(TextInput, {
              label: t('transitionPath'),
              value: draft.transitionVideo || '',
              maxLength: 512,
              placeholder: t('transitionPathPlaceholder'),
              onChange: function (v) { setField('transitionVideo', v) }
            }),
            videoStatusNode
          )
        ),
        h(Group, { id: 'fl-set-group-words', title: t('groupWords') },
          h(Field, { label: t('nameLabel'), hint: t('nameHint') },
            h(TextInput, { label: t('nameLabel'), value: draft.name, maxLength: 24, onChange: function (v) { setField('name', v) } })
          ),
          h('div', { className: 'fl-set-grid2' },
            h(Field, { label: t('headlineALabel') },
              h(TextInput, { label: t('headlineALabel'), value: draft.headlineA, maxLength: 14, onChange: function (v) { setField('headlineA', v) } })
            ),
            h(Field, { label: t('headlineBLabel') },
              h(TextInput, { label: t('headlineBLabel'), value: draft.headlineB, maxLength: 14, onChange: function (v) { setField('headlineB', v) } })
            )
          ),
          h('p', { className: 'fl-set-inlineHint' }, t('headlineHint'))
        ),
        meta.file ? h('div', { className: 'fl-set-fileLine' },
          h('span', null, t('fileLabel')),
          h('code', { className: 'fl-set-file' }, meta.file),
          h('button', {
            type: 'button',
            className: 'fl-set-reload',
            onClick: function () { window.location.reload() }
          }, t('reload'))
        ) : null
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply: function (ctx) {
        selfBoot()
        var translate = ctx.locale.bind(NS)
        var d1 = ctx.locale.register(NS, 'en', EN)
        var d2 = ctx.locale.register(NS, 'zh', ZH)
        ctx.effect(function () {
          return function () {
            try { d1() } catch (e) { /* noop */ }
            try { d2() } catch (e) { /* noop */ }
          }
        })
        ctx.slots.inject('settings.section', function () {
          return ctx.slots.register({
            name: 'settings.section',
            id: 'first-light',
            order: 26,
            label: function () { return translate('nav') }
          }, function () { return h(Panel, { locale: ctx.locale }) })
        })
      }
    }
  }
})
