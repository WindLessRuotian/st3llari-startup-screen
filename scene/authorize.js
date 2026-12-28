/* 入场授权画面。改编自 dsh-startup-screen（MIT，Copyright (c) 2026 沈宏宏，见 LICENSE-dsh-startup-screen）。
 * https://github.com/6shenhonghong9/dsh-startup-screen
 * 改动：文字和标识换成群星的；去掉黑幕、玻璃效果、原版声音素材和改窗口按钮的部分；可以放进一块会动的面板里。 */
(function () {
  'use strict'
  /** 群星图标的线条，取自 apps/desktop/resources/icon-windows.svg。 */
  var EMBLEM = '<path d="M196 6C148 4 106 38 87 84C66 134 70 188 71 232C73 292 64 338 41 380C29 402 14 422 4 434" stroke-width="12"/><path d="M196 6C240 2 282 14 306 36M363 126C368 182 378 240 394 290C410 336 446 388 498 454" stroke-width="12"/><path d="M174 32C132 38 107 90 105 150C104 172 107 194 112 212" stroke-width="12"/><path d="M196 32C240 38 268 90 274 150C279 190 271 226 276 260C281 318 265 380 264 438C267 466 280 488 294 502" stroke-width="12"/><path d="M108 206C124 188 141 160 144 126C146 162 162 192 188 205" stroke-width="12"/><path d="M197 203C211 182 220 152 218 116C228 148 250 172 277 187" stroke-width="12"/><path d="M176 60C168 84 166 112 172 146M200 58C208 78 210 98 206 128" stroke-width="7.5"/><path d="M112 212C122 234 129 262 141 276C158 292 186 301 202 314C232 303 262 281 276 260" stroke-width="12"/><path d="M310 184C322 183 330 196 328 212C326 226 317 236 309 239" stroke-width="12"/><path d="M119 189C135 193 150 199 164 208C150 212 136 218 123 227" stroke-width="15"/><path d="M293 188C277 168 243 163 217 190C243 171 264 173 280 192C285 192 290 191 293 188Z" fill="currentColor" stroke="none"/><path d="M240 162C250 159 260 161 270 166" stroke-width="6"/><path d="M231 183C225 204 232 225 248 225C264 225 271 205 265 184" stroke-width="7.5"/><path d="M248.0 189.0L250.1 199.4L260.1 196.0L252.2 203.0L260.1 210.0L250.1 206.6L248.0 217.0L245.9 206.6L235.9 210.0L243.8 203.0L235.9 196.0L245.9 199.4Z" fill="currentColor" stroke="none"/><path d="M184 265C193 277 208 277 217 265" stroke-width="9"/><path d="M124 254C126 300 122 346 116 380C108 416 92 446 84 486M97 262C100 322 97 366 86 398C79 420 70 438 60 454" stroke-width="12"/><path d="M304 138C309 200 310 256 300 300C288 350 280 396 280 446" stroke-width="12"/><path d="M322 240C330 290 354 342 396 392C420 428 436 460 452 492" stroke-width="12"/><path d="M322 39C346 38 362 62 362 88C362 114 350 133 330 133C306 133 288 110 288 84C288 58 302 40 322 39Z" stroke-width="12"/><path d="M326 64C340 64 347 76 347 90C347 104 340 114 329 114C315 114 306 102 306 88C306 74 314 64 326 64Z" stroke-width="7.5"/><path d="M274 90L372 80M321 20L337 134M286 54L304 68M288 122L304 108M344 36L338 62" stroke-width="9"/><path d="M339 136V200M339 200L333 258H354L339 200" stroke-width="9"/><path d="M190 309L176 320C179 340 169 350 174 367M176 320C184 327 190 322 195 328C204 324 207 332 208 344C213 328 226 330 234 322C246 323 254 312 268 304M268 304C272 330 268 344 260 352C250 360 240 366 226 371" stroke-width="9"/><path d="M260 281V304" stroke-width="9"/><path d="M203 360A19 19 0 1 1 202.9 360ZM203 368L207 375L214 379L207 383L203 390L199 383L192 379L199 375ZM202 398L198 412" stroke-width="9"/><path d="M176 376L118 413L135 360" stroke-width="12"/><path d="M230 376L262 396M283 421L302 433L320 356" stroke-width="12"/><path d="M167 388C150 422 130 462 114 504M240 386C245 430 250 470 254 504" stroke-width="12"/><path d="M94 369C74 375 58 396 46 418C41 427 36 436 31 444M122 358C142 354 160 344 172 332" stroke-width="12"/><path d="M292 340C320 356 354 364 386 380" stroke-width="12"/><path d="M104 180C98 172 92 166 85 161M65 159L55 148M46 177L36 166" stroke-width="9"/><path d="M27.1 85.6L41.5 102.2L62.9 97.2L51.5 116.0L62.9 134.8L41.5 129.8L27.1 146.4L25.3 124.5L5.0 116.0L25.3 107.5Z" fill="currentColor" stroke="none"/>'

  var STEPS = [
    {
      zh: '需要访问许可',
      en: 'ACCESS PERMISSION REQUIRED',
      audio: 'line-1',
      log: '等待用户授权…',
      logEn: 'AWAITING OPERATOR CONSENT',
      badge: 'AUTHORIZATION',
      action: 'grant',
      btnZh: '授予访问权限',
      btnEn: 'GRANT ACCESS',
      hold: 900,
      progress: 0.34
    },
    {
      zh: '身份资料确认',
      en: 'IDENTITY VERIFICATION',
      audio: 'line-2',
      log: '核对身份资料…',
      logEn: 'MATCHING OPERATOR RECORD',
      badge: 'IDENTITY',
      action: 'confirm',
      btnZh: '确认身份',
      btnEn: 'CONFIRM IDENTITY',
      hold: 700,
      progress: 0.5
    },
    {
      zh: '接收访问需求',
      en: 'ACCESS REQUEST RECEIVED',
      audio: 'line-3',
      log: '接收访问需求，建立会话通道…',
      logEn: 'HANDSHAKE ESTABLISHED',
      badge: 'REQUEST',
      action: 'auto',
      hold: 1200,
      progress: 0.66,
      assembleLogo: true
    },
    {
      zh: '开始读取权限',
      en: 'PERMISSION READ STARTED',
      audio: 'line-4',
      log: '开始读取权限，索引工作区与会话…',
      logEn: 'READING PERMISSION SET',
      badge: 'READ',
      action: 'auto',
      hold: 1200,
      progress: 0.8,
      hex: true
    },
    {
      zh: '读取完毕 · 核验通过',
      en: 'READ COMPLETE · VERIFIED',
      audio: 'line-5',
      log: '读取完毕，核验通过，权限已授予',
      logEn: 'PERMISSION AUTHORIZED',
      badge: 'VERIFY',
      action: 'auto',
      hold: 1600,
      progress: 0.93,
      reticle: true
    }
  ]


  var DEFAULTS = {
    theme: 'light', speed: 1, requireInteraction: true, allowSkip: true, autoAfter: 0,
    identity: '指挥官', identityId: '0087', accessLevel: '3', version: '0.1.0',
    brand1: 'ST3LLARI', brand2: 'MANY MINDS, ONE SKY', brand3a: '群星', brand3b: 'OS',
    welcomeBox: 'ST3LLARI', footer: 'POWERED BY ST3LLARI', accent: '#ff7500', glitchA: '#ff3b30', glitchB: '#2971b8',
    /* 声音留空就是静音。台词：line-1 到 line-6；音效：step confirm chime read */
    sounds: {}, volume: 0.8, play: null, keys: null, ready: null, parent: null, bootMs: 700, onHandoff: null, onDone: null
  }
  var current = null

  function start(options) {
  if (current) current.dispose()
  var C = Object.assign({}, DEFAULTS, options)
  var disposed = false
  function stale() { return disposed }
  var STALL_MS = 15000, stallTimer = null
  function disarmStall() { if (stallTimer) { clearTimeout(stallTimer); stallTimer = null } }
  function armStall() { disarmStall(); stallTimer = setTimeout(function () { if (!finished && !disposed) finish() }, STALL_MS) }

  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }

  /** 逐字渐显：比逐字截断更稳（居中排版不会因为字宽变化而抖动） */
  function typeIn(host, text, stagger) {
    host.textContent = ''
    var frag = document.createDocumentFragment()
    var n = 0
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i)
      if (ch === ' ') {
        frag.appendChild(document.createTextNode('\u00a0'))
        continue
      }
      var s = el('span', 'dsu-ch', ch)
      s.style.transitionDelay = Math.round(n * stagger) + 'ms'
      frag.appendChild(s)
      n++
    }
    host.appendChild(frag)
  }


  function emblem() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('viewBox', '-14 -14 540 540'); svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round')
    svg.innerHTML = EMBLEM
    return svg
  }

  var root = el('div', '')
  root.id = 'star-authorize'
  ;(C.parent || document.body).appendChild(root)
  /* 跟着群星的深浅色走；播到一半切换也会马上变 */
  function follow() { root.classList.toggle('dsu-dark', document.body.hasAttribute('data-ds-dark-theme')) }
  var theme = new MutationObserver(follow)
  theme.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] }); follow()
  root.style.setProperty('--dsu-accent', C.accent)
  root.style.setProperty('--dsu-glitch-a', C.glitchA)
  root.style.setProperty('--dsu-glitch-b', C.glitchB)

  var ui = {}
  var clockTimer = null
  var html =
    '<div class="dsu-plate"></div>' +
    '<div class="dsu-vignette"></div>' +
    '<div class="dsu-watermark"></div>' +
    '<div class="dsu-grain"></div>' +
    '<div class="dsu-stage">' +
    '<header class="dsu-brand">' +
      '<div class="dsu-brand-1"></div><div class="dsu-brand-2"></div>' +
      '<div class="dsu-brand-3"><b></b><span></span></div>' +
    '</header>' +
    '<div class="dsu-stepcount">[ 00 / 06 ] INIT</div>' +
    '<div class="dsu-center">' +
      '<div class="dsu-status"><span class="dsu-status-zh"></span><i class="dsu-caret"></i></div>' +
      '<div class="dsu-sub-en"></div>' +
      '<div class="dsu-rule"></div>' +
      '<div class="dsu-logo"></div>' +
      '<div class="dsu-dots" hidden></div>' +
    '</div>' +
    '<div class="dsu-idline"></div>' +
    '<div class="dsu-reticle"></div>' +
    '<div class="dsu-hex"></div>' +
    '<div class="dsu-welcome">' +
      '<div class="dsu-w1">WELCOME TO</div>' +
      '<div class="dsu-w2"></div>' +
      '<div class="dsu-w3"></div>' +
      '<div class="dsu-w4"></div>' +
    '</div>' +
    '<div class="dsu-action">' +
      '<div class="dsu-card" hidden></div>' +
      '<button class="dsu-btn" type="button">' +
        '<span class="dsu-btn-zh"></span><span class="dsu-btn-en"></span>' +
      '</button>' +
      '<div class="dsu-hint"></div>' +
    '</div>' +
    '<div class="dsu-frame">' +
      '<i class="dsu-corner dsu-c-tl"></i><i class="dsu-corner dsu-c-tr"></i>' +
      '<i class="dsu-corner dsu-c-bl"></i><i class="dsu-corner dsu-c-br"></i>' +
      '<div class="dsu-scanline"></div>' +
    '</div>' +
    '<div class="dsu-slats"></div>' +
    '<div class="dsu-voice"><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="dsu-meta"><span class="dsu-meta-1"></span><span class="dsu-meta-2"></span></div>' +
    '<div class="dsu-skip">SKIP ▸</div>' +
    '<footer class="dsu-foot"><span></span><i></i></footer>' +
    '<div class="dsu-subtitle">' +
      '<span class="dsu-sub-zh"></span><span class="dsu-sub-en2"></span>' +
    '</div>' +
    '<div class="dsu-progress"><i></i></div>' +
    '</div><div class="dsu-bloom"></div>' +
    '<div class="dsu-streak"></div>' +
    '<div class="dsu-flash"></div>'

  root.innerHTML = html

  function q(sel) { return root.querySelector(sel) }
  ui.plate = q('.dsu-plate')
  ui.watermark = q('.dsu-watermark')
  ui.flash = q('.dsu-flash')
  ui.bloom = q('.dsu-bloom')
  ui.streak = q('.dsu-streak')
  ui.vignette = q('.dsu-vignette')
  ui.brand = q('.dsu-brand')
  ui.center = q('.dsu-center')
  ui.brand1 = q('.dsu-brand-1')
  ui.brand2 = q('.dsu-brand-2')
  ui.brand3b = q('.dsu-brand-3 b')
  ui.brand3s = q('.dsu-brand-3 span')
  ui.stepcount = q('.dsu-stepcount')
  ui.status = q('.dsu-status')
  ui.statusZh = q('.dsu-status-zh')
  ui.caret = q('.dsu-caret')
  ui.subEn = q('.dsu-sub-en')
  ui.rule = q('.dsu-rule')
  ui.logo = q('.dsu-logo')
  ui.dots = q('.dsu-dots')
  ui.idline = q('.dsu-idline')
  ui.reticle = q('.dsu-reticle')
  ui.hex = q('.dsu-hex')
  ui.welcome = q('.dsu-welcome')
  ui.w1 = q('.dsu-w1')
  ui.w2 = q('.dsu-w2')
  ui.w3 = q('.dsu-w3')
  ui.w4 = q('.dsu-w4')
  ui.action = q('.dsu-action')
  ui.card = q('.dsu-card')
  ui.btn = q('.dsu-btn')
  ui.btnZh = q('.dsu-btn-zh')
  ui.btnEn = q('.dsu-btn-en')
  ui.hint = q('.dsu-hint')
  ui.skip = q('.dsu-skip')
  ui.foot = q('.dsu-foot')
  ui.footText = q('.dsu-foot span')
  ui.subZh = q('.dsu-sub-zh')
  ui.subEn2 = q('.dsu-sub-en2')
  ui.progress = q('.dsu-progress')
  ui.bar = q('.dsu-progress i')
  ui.frame = q('.dsu-frame')
  ui.scanline = q('.dsu-scanline')
  ui.slats = q('.dsu-slats')
  ui.voice = q('.dsu-voice')
  ui.meta = q('.dsu-meta')
  ui.meta1 = q('.dsu-meta-1')
  ui.meta2 = q('.dsu-meta-2')

  /* 内容填充 */
  ui.brand1.textContent = C.brand1
  ui.brand2.textContent = C.brand2
  ui.brand3b.textContent = C.brand3a
  ui.brand3s.textContent = C.brand3b
  ui.footText.textContent = C.footer
  ui.w2.textContent = C.welcomeBox
  ui.w4.textContent = '欢迎 ' + C.identity + ' 访问'
  ui.idline.textContent = '· ID CONFIRMED : ' + C.identityId

  ;(function logoStage() {
    ui.logo.appendChild(emblem())
    ui.logo.appendChild(el('div', 'dsu-logolabel', 'S T 3 L L A R I'))
  })()

  ;(function welcomeLogo() {
    ui.w3.appendChild(emblem())
    ui.w3.appendChild(el('span', 'dsu-w3label', '群 星'))
  })()

  ;(function watermark() {
    var boxes = [
      [0.60, 0.02, 0.16, 0.96], [0.78, 0.02, 0.16, 0.96], [0.96, 0.02, 0.16, 0.96],
      [0.05, 0.02, 0.10, 0.5]
    ]
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i]
      var n = el('div', 'dsu-wm')
      n.style.left = (b[0] * 100) + '%'
      n.style.top = (b[1] * 100) + '%'
      n.style.width = (b[2] * 100) + '%'
      n.style.height = (b[3] * 100) + '%'
      ui.watermark.appendChild(n)
    }
  })()

  /* 左侧六格阶段柱 + 品牌块下方的小字数据行 + 实时时钟 */
  ;(function slatsAndMeta() {
    for (var i = 0; i < STEPS.length + 1; i++) ui.slats.appendChild(el('i', 'dsu-slat'))
    ui.meta1.textContent = 'REV ' + C.version + ' · DESKTOP PROFILE'
    paintClock()
    clockTimer = setInterval(paintClock, 1000)
  })()

  ;(function reticle() {
    var ns = 'http://www.w3.org/2000/svg'
    var svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 400 400')
    function arc(cx, cy, r, a0, a1, cls, cap) {
      var rad = function (d) { return (d - 90) * Math.PI / 180 }
      var x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0))
      var x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1))
      var large = (a1 - a0) > 180 ? 1 : 0
      var p = document.createElementNS(ns, 'path')
      p.setAttribute('d', 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
        ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2))
      p.setAttribute('class', cls)
      if (cap) p.setAttribute('stroke-linecap', cap)
      return { node: p, x: x1, y: y1, x0: x0, y0: y0 }
    }
    var gA = document.createElementNS(ns, 'g')
    gA.setAttribute('class', 'dsu-ret-rot-a')
    /* 300° 弧，缺口留在正下方 6 点钟方向：底部字幕永远不会被压到，
       弧末端圆点落在 5 点钟位置，和原片一致。 */
    var a = arc(200, 200, 150, 215, 505, 'dsu-ring-a', 'round')
    gA.appendChild(a.node)
    var da = document.createElementNS(ns, 'circle')
    da.setAttribute('class', 'dsu-dot-a')
    da.setAttribute('cx', a.x.toFixed(2)); da.setAttribute('cy', a.y.toFixed(2)); da.setAttribute('r', '7')
    gA.appendChild(da)
    svg.appendChild(gA)

    var gB = document.createElementNS(ns, 'g')
    gB.setAttribute('class', 'dsu-ret-rot-b')
    var b = arc(200, 200, 104, 200, 490, 'dsu-ring-b', 'round')
    gB.appendChild(b.node)
    var db = document.createElementNS(ns, 'circle')
    db.setAttribute('class', 'dsu-dot-b')
    db.setAttribute('cx', b.x0.toFixed(2)); db.setAttribute('cy', b.y0.toFixed(2)); db.setAttribute('r', '4')
    gB.appendChild(db)
    svg.appendChild(gB)

    var gC = document.createElementNS(ns, 'g')
    var bl = arc(200, 200, 62, 118, 242, 'dsu-bracket', 'round')
    var br = arc(200, 200, 62, 298, 62, 'dsu-bracket', 'round')
    gC.appendChild(bl.node); gC.appendChild(br.node)
    svg.appendChild(gC)

    var pts = [[152, 132], [252, 268], [278, 150]]
    for (var i = 0; i < pts.length; i++) {
      var c = document.createElementNS(ns, 'circle')
      c.setAttribute('class', 'dsu-dot-o')
      c.setAttribute('cx', pts[i][0]); c.setAttribute('cy', pts[i][1]); c.setAttribute('r', '2.8')
      svg.appendChild(c)
    }
    ui.reticle.appendChild(svg)
  })()

  /* ── 时间线引擎 ───────────────────────────────────────────────────────── */
  var timers = []
  var waiters = []
  var skipped = false
  var finished = false
  var hexTimer = null

  function ms(base) { return Math.round(base / C.speed) }

  function wait(base) {
    return new Promise(function (resolve) {
      if (skipped) return resolve()
      var done = false
      function fin() {
        if (done) return
        done = true
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
        resolve()
      }
      var t = setTimeout(fin, Math.max(0, ms(base)))
      timers.push(t)
      waiters.push(fin)
    })
  }

  function waitAction() {
    return new Promise(function (resolve) {
      if (skipped || !C.requireInteraction) return resolve()
      /* 等用户操作期间不上弦：正在犹豫的人不该被看门狗踢出去 */
      disarmStall()
      var done = false
      function fin() {
        if (done) return
        done = true
        cleanup()
        armStall()
        resolve()
      }
      function onKey(e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); fin() }
      }
      function onClick(e) { e.preventDefault(); fin() }
      function cleanup() {
        clearTimeout(auto)
        ui.btn.removeEventListener('click', onClick)
        ui.action.removeEventListener('click', onClick)
        ;(C.keys || document).removeEventListener('keydown', onKey)
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
      }
      var auto = C.autoAfter > 0 ? setTimeout(fin, C.autoAfter) : 0
      ui.btn.addEventListener('click', onClick)
      ui.action.addEventListener('click', onClick)
      ;(C.keys || document).addEventListener('keydown', onKey)
      waiters.push(fin)
    })
  }

  function releaseAll() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i])
    timers.length = 0
    var list = waiters.slice()
    waiters.length = 0
    for (var j = 0; j < list.length; j++) { try { list[j]() } catch (err) { /* noop */ } }
  }

  function setProgress(p) {
    var pct = Math.max(0, Math.min(1, p))
    ui.bar.style.width = Math.round(pct * 100) + '%'
  }

  /** 六格阶段柱：走过的压暗、当前的拉满并点亮主题橙 */
  function setSlats(active) {
    var items = ui.slats.children
    for (var i = 0; i < items.length; i++) {
      var idx = i + 1
      items[i].classList.toggle('dsu-on', idx === active)
      items[i].classList.toggle('dsu-past', idx < active)
    }
  }

  /** 扫描线自上而下扫一遍（底板洗白后一次，验准时再一次） */
  function sweep() {
    if (!ui.scanline) return
    ui.scanline.classList.remove('dsu-go')
    void ui.scanline.offsetWidth
    ui.scanline.classList.add('dsu-go')
  }

  function paintClock() {
    var d = new Date()
    var pad = function (n) { return (n < 10 ? '0' : '') + n }
    ui.meta2.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
  }

  function setSubtitle(zh, en) {
    ui.subZh.classList.remove('dsu-in')
    ui.subEn2.classList.remove('dsu-in')
    setTimeout(function () {
      ui.subZh.textContent = zh || ''
      ui.subEn2.textContent = en || ''
      ui.subZh.classList.add('dsu-in')
      if (en) ui.subEn2.classList.add('dsu-in')
    }, ms(140))
  }

  function setStepCount(i, code) {
    var totalSteps = STEPS.length + 1
    ui.stepcount.textContent = '[ ' + String(i).padStart(2, '0') + ' / ' +
      String(totalSteps).padStart(2, '0') + ' ] ' + code
  }

  function startHex() {
    var lines = 12
    function line() {
      var s = ''
      for (var i = 0; i < 26; i++) {
        s += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16))
        if (i % 2 === 1) s += ' '
      }
      return s
    }
    function paint() {
      var out = []
      for (var i = 0; i < lines; i++) out.push(line())
      ui.hex.innerHTML = out.join('<br>')
    }
    paint()
    ui.hex.classList.add('dsu-in')
    sound('read')
    hexTimer = setInterval(paint, 110)
  }
  function stopHex() {
    if (hexTimer) { clearInterval(hexTimer); hexTimer = null }
    ui.hex.classList.remove('dsu-in')
  }


  /* ── 声音：有文件就放，没有就只让声纹条跳一下 ── */
  var playing = [], meterTimer = null
  function sound(name) {
    if (disposed) return null
    if (C.play) return C.play(name)
    var url = C.sounds[name]
    if (!url || disposed) return null
    var node = new Audio(url); node.volume = C.volume; playing.push(node)
    return new Promise(function (resolve) {
      var began = Date.now(), done = function () { resolve(Date.now() - began) }
      node.addEventListener('ended', done); node.addEventListener('error', done); node.addEventListener('pause', done)
      node.play().catch(done); setTimeout(done, 12000)
    })
  }
  function meter(on) { if (meterTimer) { clearTimeout(meterTimer); meterTimer = null } ui.voice.classList.toggle('dsu-on', on) }
  var audio = { step: function () { sound('step') }, confirm: function () { sound('confirm') }, chime: function () { sound('chime') } }
  var voice = {
    line: function (name) {
      var spoken = sound(name); meter(true)
      if (spoken) return spoken.then(function (time) { meter(false); return time })
      meterTimer = setTimeout(function () { meter(false) }, 1500)
      return Promise.resolve(0)
    },
    stop: function () { meter(false); playing.forEach(function (node) { node.pause() }); playing.length = 0 }
  }

  function run() {
    armStall()
    ui.plate.style.opacity = '1'
    ui.watermark.style.transition = 'opacity ' + ms(1100) + 'ms ease'
    return wait(60).then(function () {
      ui.watermark.style.opacity = '1'
      ;[ui.brand, ui.foot, ui.stepcount, ui.idline, ui.frame, ui.slats, ui.meta, ui.vignette, ui.voice].forEach(function (node) { node.classList.add('dsu-in') })
      setProgress(0.12); setStepCount(0, 'BOOT'); setSlats(0); setSubtitle('系统自检中…', 'SYSTEM SELF-CHECK')
      if (C.allowSkip) ui.skip.classList.add('dsu-in')
      return wait(C.bootMs)
    }).then(function () { sweep(); return stepLoop() }).then(function () { return finale() }).catch(function (error) { console.warn('入场画面出错，直接进入：', error); finish() })
  }

  function stepLoop() {
    var chain = Promise.resolve()
    STEPS.forEach(function (step, i) {
      chain = chain.then(function () {
        if (finished || stale()) return
        armStall()
        var n = i + 1
        /* 身份读数讲的是「身份已确认」，只属于前两幕。第 3 幕起是「接收访问需求」，
           这句信息已经过期，跟着身份核验一起退场，不再一路挂到终幕。 */
        if (i >= 2) ui.idline.classList.remove('dsu-in')
        setStepCount(n, step.badge)
        setSlats(n)
        setProgress(step.progress)
        setSubtitle(step.log, step.logEn)
        audio.step()
        /* 语音在这里起头，但**不阻塞**下面的文字渐显 —— 两者同时发生 */
        var spoke = voice.line(step.audio)

        ui.status.classList.toggle('dsu-zhline', true)
        /* 先摘掉 dsu-in 并强制一次样式计算，新的逐字 span 才会重新走渐显动画 */
        ui.status.classList.remove('dsu-in')
        ui.subEn.classList.remove('dsu-in')
        void ui.status.offsetWidth
        typeIn(ui.statusZh, step.zh, 46)
        typeIn(ui.subEn, step.en, 13)
        ui.caret.classList.toggle('dsu-on', !!step.action && step.action !== 'auto')
        requestAnimationFrame(function () {
          if (finished) return
          ui.status.classList.add('dsu-in')
          ui.subEn.classList.add('dsu-in')
        })
        ui.rule.classList.add('dsu-in')

        if (step.assembleLogo) assembleLogo()
        if (step.reticle) {
          /* 照原片：准星出现时中央只留状态字，鲸鱼标识和虚线收掉，别挤成一团 */
          ui.logo.classList.remove('dsu-in')
          ui.dots.hidden = true
          ui.reticle.classList.add('dsu-in')
          sweep()
        }
        if (step.hex) startHex()

        /* 这一步停多久 = max(视觉基准, 实际播报时长 + 收尾留白) —— 台词长就多停，
           台词短也不会干等。用户点得快时同样等这一句念完，不掐断。 */
        function holdFor(spoken) {
          var target = Math.max(ms(step.hold), (spoken || 0) + ms(240))
          return wait(Math.max(0, target - (spoken || 0)))
        }

        if (step.action === 'grant' || step.action === 'confirm') {
          showAction(step)
          return wait(520).then(function () { return waitAction() }).then(function () {
            hideAction()
            audio.confirm()
            ui.caret.classList.remove('dsu-on')
            return spoke
          }).then(function () { return wait(ms(320)) })
        }
        if (step.hex) {
          return spoke.then(holdFor).then(function () { stopHex() })
        }
        return spoke.then(holdFor)
      })
    })
    return chain
  }

  function assembleLogo() {
    ui.logo.classList.add('dsu-in')
    ui.dots.hidden = false
    ;[].forEach.call(ui.logo.querySelectorAll('path'), function (path, i) {
      var solid = path.getAttribute('stroke') === 'none'
      if (!path.animate) return
      if (solid) { path.animate([{ opacity: 0 }, { opacity: 0, offset: 0.75 }, { opacity: 1 }], { duration: ms(1500), fill: 'backwards' }); return }
      var len = path.getTotalLength(); path.style.strokeDasharray = len + ' ' + len
      path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: ms(1000), delay: ms(i * 14), easing: 'cubic-bezier(.55,.06,.24,1)', fill: 'backwards' })
    })
    return wait(300)
  }

  function showAction(step) {
    ui.btnZh.textContent = step.btnZh
    ui.btnEn.textContent = step.btnEn
    ui.card.hidden = step.action !== 'confirm'
    if (step.action === 'confirm') {
      ui.card.innerHTML = ''
      /* 纯中文标签 + 数字/名称，去掉英文双写与主机行，别堆信息 */
      var rows = [
        ['身份名称', C.identity, true],
        ['身份编号', C.identityId, false],
        ['权限等级', C.accessLevel, false]
      ]
      rows.forEach(function (r) {
        var row = el('div', 'dsu-card-row')
        row.appendChild(el('span', null, r[0]))
        row.appendChild(el('b', r[2] ? 'dsu-zhname' : null, r[1]))
        ui.card.appendChild(row)
      })
    }
    ui.hint.innerHTML = '按 <kbd>Enter</kbd> / <kbd>Space</kbd>，或点击按钮继续'
    ui.action.classList.add('dsu-in')
    ui.btn.classList.add('dsu-pulse')
  }

  function hideAction() {
    ui.action.classList.remove('dsu-in')
    ui.btn.classList.remove('dsu-pulse')
  }

  function finale() {
    if (finished || stale()) return Promise.resolve()
    armStall()
    setStepCount(6, 'WELCOME')
    setSlats(6)
    setProgress(1)
    /* 底部日志和终幕里的「欢迎 xxx 访问」区分开，避免同一句出现两遍 */
    setSubtitle('身份验证完成，会话已建立', 'IDENTITY VERIFIED · SESSION ESTABLISHED')
    audio.chime()
    /* 终幕欢迎语：自制落幕词素材 line-6（3.73 秒），在欢迎文案亮起的同一刻开念。
       素材缺失 / voiceSource=tts / voice 关闭时静音（调用时 en、zh 都传 null，不会念出合成腔）。 */
    var welcome = null

    ui.status.classList.remove('dsu-in')
    ui.subEn.classList.remove('dsu-in')
    ui.rule.classList.remove('dsu-in')
    ui.reticle.classList.remove('dsu-in')
    stopHex()
    /* 中央区（状态行/分隔线/鲸鱼/虚线）整体退场：不清掉会和 WELCOME 版式叠字 */
    ui.center.classList.add('dsu-off')
    ui.dots.hidden = true

    return wait(360)
      .then(function () {
        ui.welcome.classList.add('dsu-in')
        ui.idline.classList.remove('dsu-in')
        /* 欢迎文案亮起的同一刻开口 —— 早于画面会让人以为「话没说完画面就跳了」 */
        welcome = voice.line('line-6')
        return wait(420)
      })
      .then(function () {
        /* 结尾色散故障：分片位移 + 0.5px 模糊 + 混合模式，读起来像镜头色散 */
        var targets = [ui.w1, ui.w2, ui.w4]
        targets.forEach(function (t) {
          t.classList.add('dsu-glitch')
          t.setAttribute('data-text', t.textContent)
        })
        ui.w2.classList.add('dsu-glitch-box')   /* 黑底白字那块换加色混合 */
        void ui.welcome.offsetWidth
        targets.forEach(function (t) { t.classList.add('dsu-on') })
        return wait(640)
      })
      /* 光晕从中心炸开 + 变形光条横扫 + 文字青色 halation */
      .then(function () {
        root.classList.add('dsu-peak')
        ui.bloom.classList.add('dsu-go')
        ui.streak.classList.add('dsu-go')
        return wait(430)
      })
      /* 光晕最亮那一下补一记极短高光（是"眨一下"，不是长时间糊白） */
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(70) + 'ms linear'
        ui.flash.style.opacity = '0.72'
        return wait(90)
      })
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(340) + 'ms cubic-bezier(0.4, 0, 0.2, 1)'
        ui.flash.style.opacity = '0'
        return wait(320)
      })
      /* 欢迎语没播完就不揭幕（素材缺失时这个 Promise 立刻 resolve，不影响节奏） */
      .then(function () { return welcome })
      .then(function () { armStall(); return skipped || !C.ready ? null : C.ready() })
      /* 揭幕：整个机位后撤 + 轻微失焦，比单纯淡出更有镜头感 */
      .then(function () {
        root.classList.add('dsu-handoff')
        if (C.onHandoff) C.onHandoff()
        return wait(780)
      })
      .then(function () { return finish() })
  }

  function finish() {
    if (finished) return
    finished = true
    disarmStall()
    releaseAll()
    stopHex()
    voice.stop()
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    root.classList.add('dsu-gone')
    setTimeout(function () { var done = C.onDone; try { dispose() } finally { if (done) done() } }, ms(700))
  }


  function requestSkip() { if (skipped || finished) return; skipped = true; if (C.onHandoff) C.onHandoff(); releaseAll(); finish() }
  function onEscape(e) { if (e.key === 'Escape') requestSkip() }
  ui.skip.hidden = !C.allowSkip
  ui.skip.addEventListener('click', function (e) { e.stopPropagation(); requestSkip() })
  if (C.allowSkip) (C.keys || document).addEventListener('keydown', onEscape)
  function dispose() {
    theme.disconnect(); disposed = finished = true; disarmStall(); releaseAll(); stopHex(); voice.stop(); clearInterval(clockTimer)
    ;(C.keys || document).removeEventListener('keydown', onEscape); root.remove(); if (current === api) current = null
  }
  var api = { skip: requestSkip, dispose: dispose, root: root }
  current = api
  run()
  return api
  }
  globalThis.StarAuthorize = { start: start, DEFAULTS: DEFAULTS }
})()
