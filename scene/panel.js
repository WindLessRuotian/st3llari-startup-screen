/* 第二版仪表：版式照 GPT 的 HUD.png，每个部件单独画，所以都能动。 */
(function () {
  'use strict'
  const CYAN = '#25f1ff', GOLD = '#efb73a', WARN = '#ff7a3c'
  const D = Math.PI / 180

  /** 驾驶舱图里，操纵台只露到第几行（整张图高 1024，操纵台从 700 左右开始）。 */
  const CUT = 784
  /** 驾驶舱占掉的地方：kx/ky 缩放，side 两侧，top 上沿，foot 下沿。 */
  function layout(w, h) { const kx = w / 1536, ky = Math.min(kx, h / 830); return { kx, ky, side: 80 * kx, top: 58 * ky, foot: (CUT - 676) * ky } }
  function drawFrame(ctx, w, h, image) {
    const { ky } = layout(w, h), a = 240, b = 690, y1 = Math.round(a * ky), y2 = Math.round(h - (CUT - b) * ky)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, 1536, a, 0, 0, w, y1); ctx.drawImage(image, 0, a, 1536, b - a, 0, y1, w, y2 - y1); ctx.drawImage(image, 0, b, 1536, CUT - b, 0, y2, w, h - y2)
    const g = ctx.createLinearGradient(0, h - (CUT - b) * ky, 0, h); g.addColorStop(0, 'rgba(3,6,14,0)'); g.addColorStop(1, 'rgba(3,6,14,.55)'); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = g; ctx.fillRect(0, y2, w, h - y2); ctx.globalCompositeOperation = 'source-over'
  }

  /**
   * 画整块仪表。s 是当前状态：
   * t 时间，gx/gy 准星位置（像素），vx/vy 准星移动快慢，roll 侧倾，dist 飞行距离，alt 高低，
   * blips 雷达上的点 [{x,y,hot}]，bars 四条能量（0 到 1），gyro 是否画准星，hot 是否有危险。
   */
  function drawPanel(ctx, w, h, s) {
    const { kx, side: m, top, foot } = layout(w, h), low = h - foot, H0 = low - top, u = Math.min((w - 2 * m) / 1536, H0 / 1024), th = Math.max(1.25, 2 * u), foot2 = 222 * kx
    ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'
    const pen = (color, width = 1, alpha = 1) => { ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = th * width; ctx.globalAlpha = alpha * (s.fade ?? 1); ctx.shadowColor = color; ctx.shadowBlur = 7 * u }
    const line = (...p) => { ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke() }
    const arc = (x, y, r, a, b) => { ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.stroke() }

    for (const [x, y, dx, dy] of [[168 * kx, top, 1, 1], [w - 168 * kx, top, -1, 1], [foot2 - 22 * u, low, 1, -1], [w - foot2 + 22 * u, low, -1, -1]]) { const a = x + dx * 22 * u, b = y + dy * 22 * u; pen(CYAN, 2); line([a + dx * 48 * u, b], [a, b], [a, b + dy * 48 * u]) }

    for (const dy of [1, -1]) {
      const y = v => dy > 0 ? top + v * u : low - v * u, c = w / 2, reach = Math.min(448 * u, w * .24)
      for (const dx of [-1, 1]) {
        const x = v => c + dx * v * u, far = c + dx * reach
        pen(CYAN); line([far, y(50)], [x(210), y(50)], [x(184), y(76)], [x(86), y(76)]); pen(CYAN, 1.5); line([x(130), y(65)], [x(86), y(65)])
        const p = (s.t * .45 + (dy > 0 ? 0 : .5)) % 1, px = far + (x(210) - far) * p; pen('#d8fdff', 1.8, Math.sin(p * Math.PI)); line([px, y(50)], [px + dx * -34 * u, y(50)])
      }
      pen(GOLD, 1, .75 + .25 * Math.sin(s.t * 2.4)); line([c - 60 * u, y(74)], [c - 46 * u, y(60)], [c + 46 * u, y(60)], [c + 60 * u, y(74)])
    }

    const cy = top + H0 * .414
    for (const side of [1, -1]) {
      const ox = side > 0 ? m + 524 * u : w - m - 524 * u
      const P = (r, deg) => [ox - side * Math.cos(deg * D) * r * u, cy + Math.sin(deg * D) * r * u]
      const sweep = (r, a, b) => { const p = []; for (let i = 0; i <= 20; i++) p.push(P(r, a + (b - a) * i / 20)); return p }
      pen(CYAN, 1.15); line(...sweep(441, -45.7, 45.7))
      for (const v of [1, -1]) {
        pen(CYAN, .8); line(...sweep(453, 40 * v, 13.5 * v), ...sweep(474, 11.5 * v, 5.4 * v))
        pen(GOLD, .9); line(...sweep(470, 28.5 * v, 39 * v), P(452, 41 * v))
      }
      pen(GOLD, .95); line(P(478, -4.6), P(489, -3), P(489, 3), P(478, 4.6))
      const shift = side > 0 ? s.dist * 5 : -s.alt * 9, step = 3, off = ((shift % step) + step) % step, base = Math.floor(shift / step)
      for (let i = -12; i <= 12; i++) {
        const deg = i * step + off; if (Math.abs(deg) > 35) continue
        const big = (((i - base) % 6) + 6) % 6 === 0; pen(CYAN, big ? 1.2 : .85, Math.min(1, (35 - Math.abs(deg)) / 6)); line(P(433, deg), P(big ? 395 : 418, deg))
      }
      const at = side > 0 ? -28 + 50 * s.bars[0] : Math.max(-30, Math.min(30, s.alt * 17)); pen(GOLD, 1); ctx.beginPath(); for (const q of [P(430, at), P(404, at - 1.7), P(404, at + 1.7)]) ctx.lineTo(...q); ctx.fill()
    }

    const rx = foot2 + 118 * u, ry = low - 150 * u
    pen(CYAN, 1.15); arc(rx, ry, 100 * u, 0, 7); pen(CYAN, .8); arc(rx, ry, 47 * u, 0, 7); line([rx - 105 * u, ry], [rx + 105 * u, ry]); line([rx, ry - 105 * u], [rx, ry + 105 * u])
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + s.t * .25; pen(GOLD, .9); arc(rx, ry, 84 * u, a + .18, a + 1.05); pen(CYAN, .8); arc(rx, ry, 84 * u, a + 1.05, a + 1.4) }
    ctx.shadowBlur = 0; ctx.fillStyle = CYAN
    for (let i = 0; i < 22; i++) { const a = s.t * 1.7 - i * .045; ctx.globalAlpha = .3 * (1 - i / 22) * (s.fade ?? 1); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry, 98 * u, a - .046, a); ctx.fill() }
    for (const b of s.blips) { pen(b.hot ? WARN : '#d8fdff', 1, .95); ctx.beginPath(); ctx.arc(rx + b.x * 90 * u, ry + b.y * 90 * u, (b.hot ? 4.6 : 2.8) * u, 0, 7); ctx.fill() }

    const bx = w - foot2 - 312 * u
    s.bars.forEach((v, i) => {
      const y = low - 212 * u + i * 39 * u, H = 16 * u, L = 299 * u, weak = i === 2 && v < .45
      pen(CYAN, .75); line([bx + 260 * u, y], [bx, y], [bx, y + H], [bx + 260 * u, y + H]); pen(GOLD, .9); line([bx + 260 * u, y + H], [bx + L - 14 * u, y + H], [bx + L, y], [bx + 260 * u, y])
      pen(weak ? WARN : CYAN, 1, .95); ctx.fillRect(bx + 3 * u, y + 3 * u, Math.max(0, Math.min(1, v)) * 262 * u, H - 6 * u)
      const p = (s.t * .7 + i * .27) % 1; pen('#ffffff', 1, .5 * Math.sin(p * Math.PI)); ctx.fillRect(bx + 3 * u + p * v * 246 * u, y + 3 * u, 16 * u, H - 6 * u)
    })

    if (s.gyro > 0) { s.fade = (s.fade ?? 1) * s.gyro
      const { gx, gy } = s, k = u * 1.3, c = s.hot ? WARN : CYAN
      pen(CYAN, .7, .3); ctx.setLineDash([3 * u, 9 * u]); line([w / 2, h / 2], [gx, gy]); ctx.setLineDash([])
      pen(CYAN, .8, .5); arc(w / 2, h / 2, 5 * u, 0, 7)
      const ring = (r, pitch, yaw, spin, dash, color, width) => {
        const pt = a => { let x = Math.cos(a) * r, y = Math.sin(a) * r, z = 0; [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)]; [x, z] = [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)]; return [gx + x * k, gy + y * k, z] }
        const n = 72; for (let i = 0; i < n; i++) { if (dash && i % dash >= dash - 1.5) continue; const a = spin + i / n * 2 * Math.PI, p = pt(a), q = pt(a + 2 * Math.PI / n * 1.06); pen(color, width, .28 + .72 * (p[2] / r * .5 + .5)); ctx.shadowBlur = 0; line(p, q) }
      }
      const tilt = v => Math.max(-1.15, Math.min(1.15, v))
      ring(108, tilt(s.vy * 1.4) + .12 * Math.sin(s.t), tilt(s.vx * 1.4) + .12 * Math.cos(s.t * .8), s.t * .35, 6, c, 1.1)
      ring(95, 1.18 + tilt(s.vy) * .5, tilt(s.vx) * .9 + .25 * Math.sin(s.t * .6), -s.t * .5, 0, GOLD, .9)
      ring(95, tilt(-s.vy) * .5 + .2 * Math.sin(s.t * .5), 1.18 + tilt(s.vx) * .5, s.t * .5, 0, CYAN, .8)
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(s.roll * 5)
      for (let i = 0; i < 4; i++) { const a = i * 90 * D; pen(c, 1); arc(0, 0, 54 * k, a + 20 * D, a + 70 * D); pen(GOLD, .9); arc(0, 0, 76 * k, a + 35 * D, a + 55 * D); pen(c, 1.05); line([Math.cos(a) * 54 * k, Math.sin(a) * 54 * k], [Math.cos(a) * 80 * k, Math.sin(a) * 80 * k]) }
      pen(c, 1); line([-26 * k, 0], [-9 * k, 0], [0, 7 * k], [9 * k, 0], [26 * k, 0]); ctx.restore()
    }
    ctx.restore()
  }
  globalThis.StarPanel = { drawFrame, drawPanel, layout }
})()
