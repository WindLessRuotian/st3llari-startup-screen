// 生成陨石形状：node tools/bake-rocks.mjs，写进 assets/rocks.bin。改了形状才需要重新运行。
import { writeFileSync } from 'node:fs'
const KINDS = 5
const hash = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }
const mix = (a, b, t) => a + (b - a) * t, fade = t => t * t * (3 - 2 * t)
function noise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = fade(x - i), v = fade(y - j), w = fade(z - k)
  return mix(mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w)
}
const fbm = (x, y, z, n) => { let a = .5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 9.2; a *= .5 } return s }

/** 球面细分：三角形编号可以给所有形状共用。 */
function sphere(level) {
  const t = (1 + Math.sqrt(5)) / 2, points = [], faces = []
  const add = (x, y, z) => { const l = Math.hypot(x, y, z); points.push(x / l, y / l, z / l); return points.length / 3 - 1 }
  for (const p of [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]) add(...p)
  let list = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]
  for (let n = 0; n < level; n++) {
    const seen = new Map(), next = []
    const half = (a, b) => { const key = a < b ? a * 1e6 + b : b * 1e6 + a; let m = seen.get(key); if (m === undefined) { m = add(points[a * 3] + points[b * 3], points[a * 3 + 1] + points[b * 3 + 1], points[a * 3 + 2] + points[b * 3 + 2]); seen.set(key, m) } return m }
    for (let i = 0; i < list.length; i += 3) { const [a, b, c] = [list[i], list[i + 1], list[i + 2]], d = half(a, b), e = half(b, c), f = half(c, a); next.push(a, d, f, b, e, d, c, f, e, d, e, f) }
    list = next
  }
  return { points: new Float32Array(points), index: new Uint32Array(list) }
}

/** 一块陨石的形状：先压扁拉长，再切几个平面，加起伏，最后砸坑。返回位置、法线和凹陷程度。 */
function shape(base, seed) {
  let n = seed * 7919; const random = () => { n = (Math.imul(n, 1103515245) + 12345) >>> 0; return (n >>> 8) / 16777216 }
  const unit = () => { const z = random() * 2 - 1, a = random() * 6.2832, r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, Math.sin(a) * r, z] }
  const size = [1, .62 + random() * .28, .56 + random() * .26], cuts = Array.from({ length: 9 }, () => [...unit(), .60 + random() * .22])
  const craters = Array.from({ length: 46 }, (_, i) => { const r = i < 3 ? .34 + random() * .22 : .05 + .22 * Math.pow(random(), 3); return [...unit(), r, r * (.16 + random() * .12)] })
  const { points, index } = base, count = points.length / 3, position = new Float32Array(points.length), normal = new Float32Array(points.length), cavity = new Float32Array(count), o = seed * 13.7
  for (let i = 0; i < count; i++) {
    const x = points[i * 3], y = points[i * 3 + 1], z = points[i * 3 + 2]
    let r = .80 + (fbm(x * 1.15 + o, y * 1.15, z * 1.15, 3) - .44) * 1.05
    for (const c of cuts) { const d = x * c[0] + y * c[1] + z * c[2]; if (d > .2) { const flat = c[3] / d; if (flat < r) r = mix(r, flat, .78) } }
    const ridge = 1 - Math.abs(fbm(x * 2.7 + o, y * 2.7 + 4, z * 2.7, 4) * 2 - .94), fine = fbm(x * 7 + o, y * 7, z * 7 + 3, 4) - .47
    r += (ridge - .8) * .12 + fine * .075
    let hollow = -fine * 1.6
    for (const c of craters) { const d = Math.acos(Math.min(1, x * c[0] + y * c[1] + z * c[2])) / c[3]; if (d < 1.7) { const h = d < 1 ? d * d - 1 : 0, rim = Math.exp(-(d - 1) * (d - 1) * (d < 1 ? 34 : 11)) * .34; r += (h + rim) * c[4]; hollow += -h * .55 - rim * .5 } }
    position[i * 3] = x * r * size[0]; position[i * 3 + 1] = y * r * size[1]; position[i * 3 + 2] = z * r * size[2]; cavity[i] = hollow
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3
    const ux = position[b] - position[a], uy = position[b + 1] - position[a + 1], uz = position[b + 2] - position[a + 2], vx = position[c] - position[a], vy = position[c + 1] - position[a + 1], vz = position[c + 2] - position[a + 2]
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
    for (const p of [a, b, c]) { normal[p] += nx; normal[p + 1] += ny; normal[p + 2] += nz }
  }
  const data = new Float32Array(count * 7)
  for (let i = 0; i < count; i++) { const l = Math.hypot(normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { data[i * 7 + k] = position[i * 3 + k]; data[i * 7 + 3 + k] = normal[i * 3 + k] / l } data[i * 7 + 6] = cavity[i] }
  return data
}


const near = sphere(5), low = sphere(3), vertices = near.points.length / 3
const head = new Uint32Array([KINDS, vertices, near.index.length, low.points.length / 3, low.index.length]), body = new Int16Array(KINDS * vertices * 7)
for (let k = 0; k < KINDS; k++) { const data = shape(near, k + 1); for (let i = 0; i < data.length; i++) { const c = i % 7, v = data[i] / (c < 3 ? 2 : c < 6 ? 1 : 4); body[k * vertices * 7 + i] = Math.round(Math.max(-1, Math.min(1, v)) * 32767) } }
writeFileSync(new URL('../assets/rocks.bin', import.meta.url), Buffer.concat([head, new Uint16Array(near.index), new Uint16Array(low.index), body].map(a => Buffer.from(a.buffer, a.byteOffset, a.byteLength))))
console.log('assets/rocks.bin 写好了')
