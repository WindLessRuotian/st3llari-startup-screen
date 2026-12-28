/* 开屏主场景：飞行、虫洞、巨构、举起面板，然后交给授权画面。
 * StarStartup({ root, base, config, ready, onEnd })：root 是盖在群星上面的一层，ready 等群星界面准备好，onEnd 在全部收拾干净后调用。 */
globalThis.StarStartup = options => {
  'use strict'
  const { root, base, config, files, ready, onEnd } = options
  root.insertAdjacentHTML('beforeend', '<canvas class="ss-bg"></canvas><canvas class="ss-fg"></canvas><canvas class="ss-frame"></canvas><div class="ss-ui"><div class="ss-prompt"></div><div class="ss-aim"></div><button type="button" class="ss-skip" aria-label="跳过开屏动画">SKIP ▸</button></div><div class="ss-drag"></div>')
  const $ = name => root.querySelector('.ss-' + name)
  const bg = $('bg'), fg = $('fg'), ctx = fg.getContext('2d'), view = $('frame')
  const SPOKEN = /^(line-\d|fly|jump|base)$/
  const sound = StarSound.create(config.sound ? Object.fromEntries(files.sounds.filter(name => config.voice || !SPOKEN.test(name.replace(/\.\w+$/, ''))).map(name => [name.replace(/\.\w+$/, ''), base + 'assets/sounds/' + name])) : {}, config.volume / 100)
  const listening = new AbortController(), on = (target, type, run, more) => target.addEventListener(type, run, { ...more, signal: listening.signal })
  const keys = new EventTarget() // 按键只在这里转发，不让后面的群星收到
  let over = false
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const pic = {}
  let stones = null, blast = null, W = 1, H = 1, glOk = true
  /* 面板：举起 1.05 秒，停到 1.75 秒，2.55 秒铺满；第一句话在铺满之后出现 */
  const LIFT = 1.05, STAY = 1.75, FULL = 2.55, HOLD = 2.75
  const ease = x => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3)
  const S = { act: 1, t: 0, time: 0, x: 0, y: 0, tx: 0, ty: 0, roll: 0, shake: 0, hits: 0, hull: 1, dist: 0, gx: 0, gy: 0, vx: 0, vy: 0, rocks: [], worlds: [], lock: null, deny: 0, kick: 0, out: 0, white: 0, keys: {} }

  const rnd = (a, b) => a + Math.random() * (b - a)
  let KINDS = 5
  const rock = z => { const a = rnd(0, 6.28), c = rnd(-1, 1), s = Math.sqrt(1 - c * c); return { x: rnd(-7, 7), y: rnd(-3.6, 3.6), z, r: rnd(.35, 1) * (Math.random() < .12 ? 1.7 : 1), k: Math.floor(rnd(0, KINDS)), axis: [Math.cos(a) * s, Math.sin(a) * s, c], turn: rnd(0, 6.28), s: rnd(.15, .75) * (Math.random() < .5 ? -1 : 1) } }
  const FAR = 110
  const world = (i, z) => ({ x: (i % 2 ? 1 : -1) * rnd(15, 27), y: rnd(-9, 6), z, r: rnd(8, 13), k: 1 + i % 4 })
  function reset() {
    lower(); for (const el of [bg, fg, view]) el.style.opacity = ''
    Object.assign(S, { act: 1, t: 0, x: 0, y: 0, tx: 0, ty: 0, roll: 0, shake: 0, hits: 0, hull: 1, gx: 0, gy: 0, vx: 0, vy: 0, lock: null, deny: 0, kick: 0, out: 0, white: 1 }); blast?.clear()
    S.rocks = Array.from({ length: 26 }, (_, i) => rock(4 + i * 1.7)); S.worlds = [0, 1, 2].map(i => world(i, 34 + i * 34))
    sound.hush(.2); S.said = ''; sound.loop('engine', 1.7)
    text()
  }
  function go(act) {
    if (act === 2) { sound.play('warp'); sound.stopLoop('engine', 1.2) }
    if (act === 3) { sound.play('arrive'); sound.loop('gate', 1.5) }
    if (act === 4) { S.cue = 0; sound.play('raise') }
    if (act === 4) S.came = S.t; if (act === 2) { film.currentTime = 0; film.play().catch(() => {}) } S.act = act; S.t = 0; text(); if (act === 4) raise() }
  /** 从下面举起一块面板，停在正中，再放大铺满；面板里就是改编的原版画面。 */
  let hold = null, session = null
  function raise() {
    hold = document.createElement('div'); hold.className = 'ss-hold'
    hold.innerHTML = '<div class="ss-device"><div class="ss-bezel"><i></i><i></i><i></i><b></b><b></b><b></b><b></b></div></div>'
    root.append(hold); const device = hold.firstChild
    session = StarAuthorize.start({ play: name => sound.play(name), parent: device, bootMs: HOLD * 1000 - 60, keys, ready, identity: config.identity, identityId: config.identityId, accessLevel: config.accessLevel, version: config.version,
      onHandoff() { S.out = 1; S.act = 5; root.classList.add('ss-open'); sound.hush(.6); for (const el of [bg, fg, view]) el.style.opacity = 0; hold.querySelector('.ss-bezel').remove() }, onDone: finish })
  }
  /** 收掉面板和里面的画面。 */
  function lower() { session?.dispose(); session = null; hold?.remove(); hold = null }
  function text() {
    const say = { 1: ['进入跃迁', 'ENGAGE WARP', '移动鼠标躲避，准星压住陨石后按 <kbd>F</kbd> 发射激光'], 3: ['进入基地', 'ENTER BASE', ''] }[S.act]
    $('prompt').className = 'ss-prompt' + (S.act === 3 ? ' bright' : '')
    $('prompt').innerHTML = say ? '<div class="ss-line"><b>' + say[0] + '</b><i>' + say[1] + '</i></div><div class="ss-hint">按 <kbd>Enter</kbd> / <kbd>Space</kbd>，或点击画面继续</div>' + (say[2] ? '<div class="ss-hint">' + say[2] + '</div>' : '') : ''
    aim()
    fg.classList.toggle('ss-aiming', S.act < 4)
    root.classList.toggle('ss-white', S.act >= 4); root.dispatchEvent(new CustomEvent('star-act', { detail: S.act }))
  }
  /** 上方的瞄准提示：没锁定、已锁定、没锁定却按了 F。 */
  let aimNow = ''
  function aim() {
    const state = S.act !== 1 ? '' : S.lock ? 'lock' : S.deny > 0 ? 'deny' : 'idle'
    if (state === aimNow) return
    aimNow = state; const words = { idle: ['未锁定目标', 'NO TARGET'], lock: ['目标已锁定，按 F 发射', 'TARGET LOCKED'], deny: ['未锁定目标，无法发射', 'NO LOCK · CANNOT FIRE'] }[state]
    $('aim').className = 'ss-aim ' + state; $('aim').innerHTML = words ? '<b>' + words[0] + '</b><i>' + words[1] + '</i>' : ''
  }
  /** 准星压住的那块陨石；叠在一起时取最近的。 */
  function target() {
    const f = H * .9, gx = W * S.gx, gy = H * S.gy; let best = null
    for (const o of S.rocks) { if (o.z < 1.1 || o.z > 36 || o.heat) continue; const size = o.r / o.z * f, d = Math.hypot((o.x - S.x) / o.z * f - gx, (o.y - S.y) / o.z * f - gy); if (d < Math.max(size * .92, H * .026) && (!best || o.z < best.z)) best = o }
    return best
  }
  function shoot() {
    if (S.act !== 1 || !blast || blast.busy) return
    if (S.lock) { blast.fire(S.lock); sound.play('laser', { rate: rnd(.95, 1.05), pan: S.gx * .5 }); S.deny = 0; S.kick = 1 } else { S.deny = 0; aimNow = ''; S.deny = 1.3; sound.play('deny') }
    aim()
  }
  function next() {
    if (S.act === 1) go(2)
    else if (S.act === 3 && S.t > 1.2) go(4)
  }
  /** 收场：淡出，然后把声音、显卡资源和监听全部放掉。 */
  function finish() {
    if (over) return
    over = true; S.act = 9; sound.hush(.4); film.pause(); listening.abort(); root.classList.add('ss-gone')
    setTimeout(() => {
      // 一样一样收，哪样出错都不耽误后面的，最后一定把群星露出来
      for (const step of [lower, () => { film.removeAttribute('src'); film.load() }, () => stones?.dispose(), () => bg.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(), () => sound.close()]) try { step() } catch (error) { console.error('开屏动画收尾出错', error) }
      onEnd()
    }, 480)
  }

  function update(dt) {
    // 每一幕的台词：能出声之后才念，一幕只念一次；其他声音会自动压低
    const say = { 1: ['fly', 1], 2: ['jump', .25], 3: ['base', 1.3] }[S.act]
    if (say && S.said !== say[0] && S.t > say[1] && sound.context.state === 'running') { S.said = say[0]; sound.play(say[0]) }
    S.t += dt; S.time += dt; if (S.out > 0) S.out = Math.min(1, S.out + dt / .9)
    S.white = Math.max(0, S.white - dt * 1.4); S.shake = Math.max(0, S.shake - dt * 2); if (!S.shake) S.hurt = 0
    const k = S.keys
    if (k.ArrowLeft) S.tx -= dt * 5; if (k.ArrowRight) S.tx += dt * 5; if (k.ArrowUp) S.ty -= dt * 4; if (k.ArrowDown) S.ty += dt * 4
    S.tx = Math.max(-3, Math.min(3, S.tx)); S.ty = Math.max(-1.7, Math.min(1.7, S.ty))
    const ox = S.gx, oy = S.gy, q = Math.min(1, dt * 26); S.gx += (S.tx / 6 - S.gx) * q; S.gy += (S.ty / 3.4 - S.gy) * q
    S.vx += ((S.gx - ox) / Math.max(dt, .001) - S.vx) * Math.min(1, dt * 7); S.vy += ((S.gy - oy) / Math.max(dt, .001) - S.vy) * Math.min(1, dt * 7)
    S.hull = Math.min(1, S.hull + dt * .05); S.dist += dt * (S.act === 2 ? 7.5 + S.t * 30 : S.act === 1 ? 7.5 : S.act === 4 ? 12 : 1.2)
    const px = S.x; S.x += (S.tx - S.x) * Math.min(1, dt * 3.2); S.y += (S.ty - S.y) * Math.min(1, dt * 3.2)
    S.roll += ((calm ? 0 : (S.x - px) / Math.max(dt, .001) * -.028) - S.roll) * Math.min(1, dt * 4)
    if (S.act === 1 || S.act === 2) {
      const v = S.act === 1 ? 7.5 : 7.5 + S.t * 90
      blast?.update(dt, v, { x: S.x, y: S.y }, o => { sound.play('explode-' + Math.floor(rnd(1, 4)), { gain: 1 / (1 + Math.max(0, o.z - 4) / 16), rate: rnd(.88, 1.1) / Math.sqrt(Math.max(.7, Math.min(1.5, o.r))), pan: (o.x - S.x) / o.z * 1.2 }); S.shake = Math.max(S.shake, .5 * Math.min(1, 9 / o.z)); Object.assign(o, rock(rnd(38, 48)), { heat: 0 }) })
      const held = S.lock; S.lock = S.act === 1 ? target() : null; if (S.lock && !held && S.time - (S.beeped ?? -9) > .45) { S.beeped = S.time; sound.play('lock') } S.deny = Math.max(0, S.deny - dt); S.kick = Math.max(0, S.kick - dt * 5); aim()
      for (const o of S.rocks) {
        o.z -= v * dt; o.turn += o.s * dt
        if (o.z < .45) {
          if (S.act === 1 && Math.hypot(o.x - S.x, o.y - S.y) < o.r * .6 + .25) { S.shake = 1; S.hurt = 1; sound.play('hurt'); S.hits++; S.hull = Math.max(.12, S.hull - .22) }
          Object.assign(o, rock(rnd(38, 48)), { heat: 0 }); if (S.act === 1 && Math.random() < .35) { o.x = S.x + rnd(-1, 1); o.y = S.y + rnd(-.8, .8) }
        }
      }
      S.worlds.forEach((o, i) => { o.z -= v * .42 * dt; if (o.z < 3) Object.assign(o, world(o.k + (Math.floor(o.k + i) % 2 ? 1 : 2), FAR)) })
      if (S.act === 2 && S.t > 2.6) { S.white = 1; go(3) }
    } else if (S.act === 4) { const device = hold?.firstChild; if (S.cue === 0 && S.t > LIFT) { S.cue = 1; sound.play('boot') } if (S.cue === 1 && S.t > STAY - .05) { S.cue = 2; sound.play('zoom'); sound.stopLoop('gate', 1) } if (device && S.t > LIFT + .05 && !device.dataset.at) device.dataset.at = 'still'; if (device && S.t > STAY && device.dataset.at === 'still') device.dataset.at = 'full'; if (S.t > FULL + .05) go(5) }
  }

  function cover(img, zoom, dx = 0, dy = 0) { const s = Math.max(W / img.width, H / img.height) * zoom; ctx.drawImage(img, W / 2 - img.width * s / 2 + dx, H / 2 - img.height * s / 2 + dy, img.width * s, img.height * s) }
  function back(name, t) {
    if (glOk) try { StarArt.renderGL(bg, name, { t }); return } catch (error) { console.error(error); glOk = false }
    cover(pic[name], 1.1)
  }
  /** 先画远处的星球，再把立体陨石整层盖上去，最后给快撞上的画框。 */
  function flying(alpha) {
    const f = H * .9, cx = W / 2, cy = H * .5
    for (const o of [...S.worlds].sort((a, b) => b.z - a.z)) {
      const size = o.r / o.z * f * (o.k === 2 ? 1.7 : 1), x = cx + (o.x - S.x * .2) / o.z * f, y = cy + (o.y - S.y * .2) / o.z * f
      if (size < 1 || x < -size || x > W + size || y < -size || y > H + size) continue
      ctx.globalAlpha = Math.max(0, alpha * Math.min(1, (FAR - o.z) / 14)); ctx.drawImage(pic['planet-' + o.k], x - size, y - size, size * 2, size * 2)
    }
    ctx.globalAlpha = 1
    if (!stones) return
    const q = Math.min(1, 1600 / W), w = Math.round(W * q), h = Math.round(H * q)
    const list = S.rocks.filter(o => o.z > .3).sort((a, b) => b.z - a.z).map(o => ({ ...o, x: o.x - S.x, y: o.y - S.y, alpha: alpha * Math.min(1, (48 - o.z) / 10) * Math.min(1, (o.z - .3) * 1.8) }))
    const sky = blast.scene({ x: S.x, y: S.y }); for (const c of sky.chunks) list.push({ ...c, x: c.x - S.x, y: c.y - S.y, alpha: alpha * Math.min(1, (c.life - c.t) * 1.6) * Math.min(1, (c.z - .25) * 2) })
    list.sort((a, b) => b.z - a.z); ctx.drawImage(stones.draw(w, h, f * q, list, sky), 0, 0, W, H)
    const [lx, ly, lz, power] = sky.light
    if (power > 0 && lz > .3) { const x = cx + lx / lz * f, y = cy + ly / lz * f, size = Math.min(W, 5.5 / lz * f), g = ctx.createRadialGradient(x, y, 0, x, y, size), p = power * power; g.addColorStop(0, `rgba(255,236,205,${p * .85})`); g.addColorStop(.08, `rgba(255,186,104,${p * .34})`); g.addColorStop(.4, `rgba(255,110,40,${p * .09})`); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - size, y - size, size * 2, size * 2); ctx.globalCompositeOperation = 'source-over' }
    ctx.strokeStyle = '#ff7a3c'; ctx.lineWidth = Math.max(1.5, H / 500); ctx.globalAlpha = .9 * alpha
    for (const o of S.lock ? [S.lock] : []) { const b = o.r / o.z * f * 1.2, l = b * .4, x = cx + (o.x - S.x) / o.z * f, y = cy + (o.y - S.y) / o.z * f; for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { ctx.beginPath(); ctx.moveTo(x + i * b, y + j * (b - l)); ctx.lineTo(x + i * b, y + j * b); ctx.lineTo(x + i * (b - l), y + j * b); ctx.stroke() } ctx.fillStyle = '#ff9a4d'; ctx.font = Math.round(H / 74) + 'px "Cascadia Mono",Consolas,monospace'; ctx.fillText('D ' + String(Math.round(o.z * 120)).padStart(4, '0') + ' M', x + b + H / 90, y - b + H / 74) }
    ctx.globalAlpha = 1
  }
  const danger = o => o.z < 16 && o.z > .6 && Math.hypot(o.x - S.x, o.y - S.y) < o.r * .6 + .4
  /** 巨构视频：带透明，循环播放；没准备好时先用第一帧的图顶上。 */
  const film = document.createElement('video'); film.muted = film.loop = film.playsInline = true; film.preload = 'auto'
  const live = () => film.readyState >= 2 ? film : pic.starfort
  function drawBase(size, alpha) {
    const x = W / 2 - S.x * W * .011, y = H * .47 + Math.sin(S.time * .6) * H * .004 - S.y * H * .018, tall = size * 1368 / 1856, beat = .8 + .2 * Math.sin(S.time * 2.1)
    ctx.globalAlpha = alpha; ctx.drawImage(live(), x - size / 2, y - tall / 2, size, tall)
    const g = ctx.createRadialGradient(x, y, 0, x, y, size * .30); g.addColorStop(0, 'rgba(120,235,255,.30)'); g.addColorStop(.35, 'rgba(50,190,255,.12)'); g.addColorStop(1, 'rgba(20,120,255,0)')
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha * beat; ctx.fillStyle = g; ctx.fillRect(x - size, y - size, size * 2, size * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1
  }
  const zoom = .62 // 巨构大小
  /** 巨构的宽度：一出虫洞就比窗口宽，之后一直压过来，始终看不到全貌。高窗口按高度算，免得上下露出边。 */
  const near = t => Math.max(W, H * 1.15) * (.98 + .24 * (1 - Math.exp(-t / 2.8)) + t * .005) * zoom

  function draw() {
    const { act, t } = S
    if (act >= 5) return
    const jolt = calm ? 0 : act === 2 ? Math.min(1, t) * 5 : S.shake * 14
    // 驾驶舱跟着抖：幅度比窗外小，慢半拍，还带一点歪斜。抖得越猛放得越大，免得画面边缘露出来
    const sway = jolt * .65, tilt = Math.sin(S.time * 47) * sway * .0004
    view.style.opacity = 1; view.style.transform = `translate(${-S.x * 2 + Math.sin(S.time * 61 - .7) * sway}px,${-S.y * 2 + Math.cos(S.time * 53 - .7) * sway}px) rotate(${tilt}rad) scale(${1.015 + sway * (2 / H + .0004 * W / H)})`
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.save()
    ctx.translate(W / 2 + Math.sin(S.time * 61) * jolt, H / 2 + Math.cos(S.time * 53) * jolt); ctx.save(); ctx.rotate(S.roll); ctx.scale(1.04, 1.04); ctx.translate(-W / 2, -H / 2)
    bg.style.opacity = 1; bg.style.transform = `translate(${-S.x * 9}px,${-S.y * 9}px) rotate(${S.roll}rad) scale(1.22)`
    if (act === 1) { back('stars', S.time); flying(1) }
    else if (act === 2) { back(t < .35 ? 'stars' : 'warp', S.time * (1 + t * .5)); if (t > .35) rush(t - .35); if (t < .9) flying(1 - t / .9) }
    else if (act === 3) { back('stars', S.time); drawBase(near(t), Math.min(1, t * 2.5)) }
    else if (act === 4) { back('stars', S.time); drawBase(near(S.came + t) * (1 + .28 * ease(t / 2.4)), 1); ctx.fillStyle = '#02040a'; ctx.globalAlpha = .55 * ease(t / 1.2); ctx.fillRect(-W * .1, -H * .1, W * 1.2, H * 1.2); ctx.globalAlpha = 1 }
    ctx.restore(); ctx.translate(-W / 2, -H / 2)
    const flash = S.white
    if (flash > 0) { ctx.fillStyle = '#dffaff'; ctx.globalAlpha = Math.min(1, flash); ctx.fillRect(-20, -20, W + 40, H + 40); ctx.globalAlpha = 1 }
    const near1 = act < 3 ? S.rocks.filter(o => o.z > .6 && o.z < 34) : []
    if (act < 5) StarPanel.drawPanel(ctx, W, H, { t: S.time, fade: act === 4 ? Math.max(0, 1 - t / .5) : 1, gx: W * (.5 + S.gx), gy: H * (.5 + S.gy), vx: S.vx, vy: S.vy, roll: S.roll, dist: S.dist, alt: S.y, gyro: act < 4 ? 1 : 0, hot: act === 1 && !!S.lock,
      blips: act < 3 ? near1.map(o => ({ x: Math.max(-.9, Math.min(.9, (o.x - S.x) / 9)), y: .75 - o.z / 34 * 1.55, hot: danger(o) })).filter(o => Math.hypot(o.x, o.y) < 1) : [{ x: 0, y: -.45, hot: false }],
      bars: [act === 2 ? Math.min(1, .55 + t * .4) : act === 1 ? .55 : .3, .62 + .1 * Math.sin(S.time * .9), S.hull, act === 1 ? Math.min(1, t / 6) : act === 2 ? Math.max(0, 1 - t / 2.4) : 1] })
    if (S.shake > 0 && S.hurt) { const g = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .6); g.addColorStop(0, 'rgba(255,70,40,0)'); g.addColorStop(1, `rgba(255,70,40,${S.shake * .55})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
    ctx.restore()
  }
  function rush(t) {
    const size = Math.hypot(W, H) * 1.05; ctx.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 3; i++) { const p = (t * .95 + i / 3) % 1; ctx.globalAlpha = Math.sin(p * Math.PI) * .72 * Math.min(1, t * 2); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(i * 2.1 + t * .12); const q = size * (.9 + p * p * 2.4); ctx.drawImage(pic.warp, -q / 2, -q / 2, q, q); ctx.restore() }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
  }
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 1.5); W = fg.width = Math.max(1, Math.round(innerWidth * d)); H = fg.height = Math.max(1, Math.round(innerHeight * d))
    const k = Math.min(1, 1280 / W); bg.width = Math.round(W * k); bg.height = Math.round(H * k)
    view.width = W; view.height = H; StarPanel.drawFrame(view.getContext('2d'), W, H, pic.cockpit)
    const f = StarPanel.layout(innerWidth, innerHeight), css = root.style; css.setProperty('--k', f.kx); css.setProperty('--top', f.top + 'px'); css.setProperty('--foot', f.foot + 'px')
  }
  function loop(now) {
    if (over) return
    const dt = Math.min(.05, (now - (loop.last || now)) / 1000); loop.last = now
    // 授权画面已经退场却没有通知过来，说明它出了错：等一会儿就直接收场
    const page = S.act === 5 ? root.querySelector('#star-authorize') : null
    S.lost = S.act === 5 && (!page || page.classList.contains('dsu-gone')) ? (S.lost ?? 0) + dt : 0
    if (S.lost > 1.5) return finish()
    try { update(dt); draw() } catch (error) { console.error('开屏动画出错，直接进入群星', error); return finish() }
    requestAnimationFrame(loop)
  }

  on(window, 'resize', () => { if (pic.cockpit) { resize(); draw() } })
  on(root, 'mousemove', e => { S.tx = Math.max(-3, Math.min(3, (e.clientX / innerWidth - .5) * 6)); S.ty = Math.max(-1.7, Math.min(1.7, (e.clientY / innerHeight - .5) * 3.4)) })
  // 动画盖着的时候，单个按键都归动画用；带 Ctrl、Alt、Win 的组合键照常交给群星和系统
  const typed = e => { if (e.ctrlKey || e.altKey || e.metaKey) return false; e.preventDefault(); e.stopImmediatePropagation(); return true }
  on(window, 'keydown', e => {
    if (!typed(e)) return
    S.keys[e.key] = true; keys.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, code: e.code, repeat: e.repeat }))
    if (e.repeat || S.act >= 4) return
    if (e.code === 'KeyF') shoot(); else if (e.code === 'KeyM') sound.mute(); else if (e.key === 'Escape') finish(); else if (e.key === 'Enter' || e.key === ' ') next()
  }, { capture: true })
  on(window, 'keyup', e => { S.keys[e.key] = false; typed(e) }, { capture: true })
  on(window, 'blur', () => { S.keys = {} })
  on(fg, 'click', next); on($('skip'), 'click', finish)

  film.src = base + 'assets/starfort.webm'; film.load()
  const picture = async name => { const image = new Image(); image.src = base + 'assets/' + name + '.webp'; await image.decode(); pic[name] = image }
  Promise.all([fetch(base + 'assets/rocks.bin').then(reply => { if (!reply.ok) throw new Error('陨石文件打不开'); return reply.arrayBuffer() }), ...['warp', 'starfort', 'cockpit', 'planet-1', 'planet-2', 'planet-3', 'planet-4'].map(picture)]).then(([shapes]) => {
    if (over) return
    const c = document.createElement('canvas'), n = c.width = c.height = pic.warp.width, x = c.getContext('2d'); x.drawImage(pic.warp, 0, 0)
    const px = x.getImageData(0, 0, n, n); for (let i = 0; i < px.data.length; i++) if (i % 4 < 3) px.data[i] = Math.max(0, px.data[i] - 62) * 1.32
    x.putImageData(px, 0, 0); pic.warp = c
    try { stones = StarRocks.create(shapes); KINDS = stones.count; blast = StarBlast.create(KINDS)
      // 先在看不见的地方完整炸一次，真正第一次开火就不会顿
      const dummy = { x: 0, y: 0, z: 9, r: 1, k: 0, axis: [0, 1, 0], turn: 0, alpha: 1, heat: 0 }, eye = { x: 0, y: 0 }
      blast.fire(dummy)
      for (let n = 0; n < 36; n++) { blast.update(1 / 60, 1, eye, () => {}); const sky = blast.scene(eye); if (n % 6 === 5) ctx.drawImage(stones.draw(320, 200, 180, [dummy, ...sky.chunks.map(c => ({ ...c, alpha: 1 }))], sky), 0, 0, 1, 1) }
      blast.clear()
      // 爆炸的闪光和锁定的小字也先画一次
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(300, 300, 0, 300, 300, 280); g.addColorStop(0, 'rgba(255,236,205,.8)'); g.addColorStop(.08, 'rgba(255,186,104,.3)'); g.addColorStop(.4, 'rgba(255,110,40,.09)'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.fillRect(20, 20, 560, 560); ctx.font = '11px "Cascadia Mono",Consolas,monospace'; ctx.fillText('D 0123456789 M', 40, 40); ctx.restore()
    } catch (error) { console.error('开屏动画：陨石画不出来', error) }
    resize(); reset()
    try { StarArt.renderGL(bg, 'warp', { t: 0 }) } catch (error) { glOk = false }
    requestAnimationFrame(loop)
  }).catch(error => { console.error('开屏动画没有准备好，直接进入群星', error); finish() })
  return { skip: finish, stage: S, sound, film }
}
