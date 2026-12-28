/* 激光和爆炸。这里只算每个粒子在哪、多亮；怎么画在 rocks.js 里。坐标：x 向右，y 向下，z 向前。 */
(function () {
  'use strict'
  const rnd = (a, b) => a + Math.random() * (b - a)
  const unit = () => { const z = rnd(-1, 1), a = rnd(0, 6.2832), r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, Math.sin(a) * r, z] }
  const HIT = .08, BURST = .26, BEAM = .34
  /** 从白热到暗红的颜色，h 从 1 到 0。 */
  const hot = h => [Math.min(1, h * 2.6) * 1.0, Math.pow(Math.max(0, h), 1.35) * .72, Math.pow(Math.max(0, h), 3) * .55]

  function create(kinds) {
    let motes = [], streaks = [], chunks = [], shots = []
    const light = { x: 0, y: 0, z: 0, power: 0 }
    const POINT = 10, LINE = 12, points = new Float32Array(5000 * POINT), lines = new Float32Array(1600 * 6 * LINE)

    /** 向锁定的陨石发射两道激光。gun 是两个炮口相对机甲的位置。 */
    function fire(rock) { shots.push({ rock, t: 0, done: false, seed: Math.random() }) }
    /** 炮口固定在机甲上，所以每一帧都按机甲现在的位置算。 */
    const guns = cam => [-1, 1].map(side => [cam.x + side * .92, cam.y + .56, 1.05])

    function explode({ x, y, z, r, k }) {
      Object.assign(light, { x, y, z, power: 1 })
      for (let i = 0; i < 26; i++) {
        const d = unit(), big = i < 7, v = big ? rnd(.5, 1.7) : rnd(1.3, 5)
        chunks.push({ x: x + d[0] * r * .45, y: y + d[1] * r * .4, z: z + d[2] * r * .4, vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, r: r * (big ? rnd(.24, .42) : rnd(.06, .19)), k: big ? (k + i) % kinds : Math.floor(rnd(0, kinds)), axis: unit(), turn: rnd(0, 6), s: rnd(1, big ? 3 : 8) * (Math.random() < .5 ? -1 : 1), heat: rnd(.55, 1), life: rnd(2.2, 3.6), t: 0 })
      }
      for (let i = 0; i < 190; i++) { // 尘埃：被太阳照亮的灰褐色云
        const d = unit(), v = rnd(.15, 1) ** 1.6 * 3.1, age = rnd(1.5, 3.8)
        motes.push({ kind: 1, x: x + d[0] * r * rnd(0, .7), y: y + d[1] * r * rnd(0, .7), z: z + d[2] * r * rnd(0, .7), vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, drag: 1.5, size: r * rnd(.22, .5), grow: r * rnd(.5, 1.3), t: 0, life: age, a: rnd(.20, .46), seed: rnd(0, 50), tone: rnd(.7, 1.15) })
      }
      for (let i = 0; i < 74; i++) { // 高温气体：很快由白变红再熄灭
        const d = unit(), v = rnd(.2, 1) * (i < 20 ? 1.2 : 3.6); motes.push({ kind: 3, x: x + d[0] * r * .3, y: y + d[1] * r * .3, z: z + d[2] * r * .3, vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, drag: 2.6, size: r * rnd(.22, .5), grow: r * rnd(.5, 1.3), t: 0, life: i < 20 ? rnd(.14, .34) : rnd(.35, .95), a: rnd(.30, .62), seed: rnd(0, 50), tone: 1 })
      }
      for (let i = 0; i < 420; i++) { // 碎砂
        const d = unit(), v = rnd(.6, 7); motes.push({ kind: 2, x: x + d[0] * r * .4, y: y + d[1] * r * .4, z: z + d[2] * r * .4, vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, drag: .15, size: r * rnd(.006, .026), grow: 0, t: 0, life: rnd(1, 2.8), a: 1, seed: rnd(0, 50), tone: rnd(.6, 1.3) })
      }
      for (let i = 0; i < 260; i++) { // 火花
        const d = unit(), v = rnd(2, 15) * (Math.random() < .3 ? 1 : .6); streaks.push({ x, y, z, vx: d[0] * v, vy: d[1] * v, vz: d[2] * v, t: 0, life: rnd(.25, 1.25), w: rnd(.006, .019), len: rnd(.03, .075) })
      }
    }

    /** 往前走 dt 秒；speed 是机甲往前飞的速度。onBurst 在陨石炸开的那一刻调用。 */
    function update(dt, speed, cam, onBurst) {
      const drift = speed * .42 // 炸开之后的东西被爆炸推着走，掠过得慢一些
      light.z -= drift * dt; light.power = Math.max(0, light.power - dt * 2.6)
      for (const s of shots) {
        s.t += dt; const { rock } = s
        if (!s.done) s.at = { x: rock.x, y: rock.y, z: rock.z, r: rock.r, k: rock.k }
        if (s.t < BEAM) for (const g of guns(cam)) for (let i = 0; i < 6; i++) { // 光束周围飘散的光粒
          const p = Math.pow(Math.random(), 1.7) * Math.min(1, s.t / HIT), d = unit()
          motes.push({ kind: 0, cool: true, x: g[0] + (s.at.x - g[0]) * p + d[0] * .02, y: g[1] + (s.at.y - g[1]) * p + d[1] * .02, z: g[2] + (s.at.z - g[2]) * p, vx: d[0] * .5, vy: d[1] * .5, vz: d[2] * .5 + drift, drag: 0, size: rnd(.008, .026) * (1 + p * 2), grow: -.004, t: 0, life: rnd(.15, .6), a: rnd(.5, 1), seed: 0, tone: 1 })
        }
        if (!s.done && s.t > HIT) {
          rock.heat = Math.min(1, (s.t - HIT) / (BURST - HIT))
          for (let i = 0; i < 7; i++) { const d = unit(); streaks.push({ x: rock.x + d[0] * rock.r * .3, y: rock.y + d[1] * rock.r * .3, z: rock.z - rock.r * .75, vx: d[0] * rnd(1, 5), vy: d[1] * rnd(1, 5), vz: -rnd(1, 5), t: 0, life: rnd(.12, .4), w: .008, len: .04 }) }
          if (s.t > BURST) { s.done = true; explode(s.at); onBurst(rock) }
        }
      }
      shots = shots.filter(s => s.t < BEAM + .1)
      const step = p => { p.t += dt; const q = Math.exp(-(p.drag ?? 0) * dt); p.vx *= q; p.vy *= q; p.vz *= q; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz - drift) * dt }
      for (const list of [motes, streaks, chunks]) list.forEach(step)
      for (const c of chunks) { c.turn += c.s * dt; c.heat = Math.max(0, c.heat - dt * .8) }
      const alive = p => p.t < p.life && p.z > .25
      motes = motes.filter(alive).slice(-5000); streaks = streaks.filter(alive).slice(-1500); chunks = chunks.filter(alive)
    }

    /** 换算成画图用的数组。cam 是机甲位置。 */
    function scene(cam) {
      let n = 0, m = 0
      const order = [1, 2, 3, 0]
      for (const kind of order) for (const p of motes) {
        if (p.kind !== kind) continue
        const q = p.t / p.life, near = Math.min(1, (p.z - .25) * (kind === 1 ? .55 : 2)); let c, a
        if (kind === 1) { const warm = Math.max(0, 1 - p.t / .35); c = [.25 * p.tone + warm * .8, .215 * p.tone + warm * .3, .185 * p.tone + warm * .06]; a = p.a * near * Math.pow(1 - q, 1.4) * Math.min(1, p.t / .05 + .3) }
        else if (kind === 2) { const g = Math.max(0, 1 - p.t / .35) * .7; c = [.36 * p.tone + g, .32 * p.tone + g * .34, .27 * p.tone + g * .06]; a = Math.min(1, Math.max(0, p.z - 1.2) * .6) * Math.min(1, (1 - q) * 3) }
        else { c = p.cool ? [.35, .85, 1] : hot(1 - q); a = p.a * near * (1 - q) }
        points.set([p.x - cam.x, p.y - cam.y, p.z, Math.max(.002, p.size + p.grow * (kind === 1 || kind === 3 ? 1 - Math.exp(-p.t * 1.6) : q)), c[0], c[1], c[2], a, kind, p.seed], n++ * POINT)
        if (n >= 5000) break
      }
      const ribbon = (a, b, wa, wb, color, alpha, kind) => { if (m > 1590 * 6) return; for (const [end, side] of [[0, -1], [0, 1], [1, -1], [1, -1], [0, 1], [1, 1]]) lines.set([a[0] - cam.x, a[1] - cam.y, a[2], b[0] - cam.x, b[1] - cam.y, b[2], end, side, end ? wb : wa, color, alpha, kind], m++ * LINE) }
      for (const p of streaks) { const q = 1 - p.t / p.life; const w = Math.min(p.w, p.z * .0021); ribbon([p.x, p.y, p.z], [p.x - p.vx * p.len, p.y - p.vy * p.len, p.z - p.vz * p.len], w, w * .15, q, Math.min(1, q * 1.6) * Math.min(1, Math.max(0, p.z - .8) * .5), 0) }
      for (const s of shots) if (s.t < BEAM) {
        const go = Math.min(1, s.t / HIT), power = Math.min(1, s.t / .03) * Math.pow(1 - s.t / BEAM, .55) * (.86 + .14 * Math.sin(s.t * 190 + s.seed * 9))
        for (const g of guns(cam)) ribbon(g, [g[0] + (s.at.x - g[0]) * go, g[1] + (s.at.y - g[1]) * go, g[2] + (s.at.z - g[2]) * go], .085, .11, s.t * 30, power, 1)
      }
      return { points, pointCount: n, lines, lineCount: m, light: [light.x - cam.x, light.y - cam.y, light.z, light.power], chunks }
    }
    return { fire, update, scene, clear() { motes = []; streaks = []; chunks = []; shots = []; light.power = 0 }, get busy() { return shots.some(s => s.t < .2) }, get flash() { return light } }
  }
  globalThis.StarBlast = { create }
})()
