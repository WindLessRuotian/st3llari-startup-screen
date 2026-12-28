/* 群星开屏动画：后台部分。提供画面素材，并在群星启动时把一小段引导代码放进页面。 */
import { createReadStream, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import z from '@st3llari/schemastery'
import { bootstrap } from './boot.js'

export const name = 'st3llari-startup-screen'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const ROUTE = '/startup-screen'
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version
const SCRIPTS = ['art.js', 'rocks.js', 'blast.js', 'panel.js', 'sound.js', 'authorize.js', 'stage.js']
const STYLES = ['stage.css', 'authorize.css']
const TYPES = { '.webp': 'image/webp', '.webm': 'video/webm', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.bin': 'application/octet-stream' }

/** 设置项。改了立即保存，下次启动群星时生效。 */
export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
  sound: z.boolean().default(true).volatile(),
  voice: z.boolean().default(true).volatile(),
  volume: z.number().step(1).min(0).max(100).default(80).volatile(),
  identity: z.string().max(24).default('指挥官').volatile(),
  identityId: z.string().max(12).default('0087').volatile(),
  accessLevel: z.string().max(12).default('3').volatile(),
})

export function apply(ctx, config) {
  const read = () => ({ ...Object.fromEntries(Object.keys(config).map(key => [key, config[key].get()])), version: VERSION })
  const list = folder => readdirSync(join(ROOT, 'assets', folder), { withFileTypes: true }).filter(entry => entry.isFile() && extname(entry.name).toLowerCase() in TYPES).map(entry => entry.name)
  const files = { sounds: list('sounds') }
  // 只认启动时列出来的文件，别的一律打不开
  const assets = new Map([...list('.').map(file => [`/assets/${file}`, join(ROOT, 'assets', file)]), ...files.sounds.map(file => [`/assets/sounds/${file}`, join(ROOT, 'assets', 'sounds', file)])])
  const joined = names => names.map(file => readFileSync(join(ROOT, 'scene', file), 'utf8')).join(names === SCRIPTS ? '\n;\n' : '\n')
  const pages = {
    '/scene.js': () => ['text/javascript; charset=utf-8', joined(SCRIPTS)],
    '/scene.css': () => ['text/css; charset=utf-8', joined(STYLES)],
    '/again.js': () => ['text/javascript; charset=utf-8', bootstrap({ base: `${ROUTE}/`, config: { ...read(), enabled: true }, files, again: true })],
  }

  // 这张表在后台启动完成时只收集一次，所以要尽早登记，不能等别的服务；放在最前面，好早点盖住白色的加载页
  ctx.on('webserver/index-inject', (table) => {
    if (config.enabled.get()) table.unshift({ kind: 'script', placement: 'body', text: bootstrap({ base: `${ROUTE}/`, config: read(), files, again: false }) })
  })

  ctx.inject(['webServer'], (child) => {
    child.effect(() => child.webServer.register({
      kind: 'prefix', path: ROUTE,
      handler(request, response) {
        const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname).slice(ROUTE.length), head = request.method === 'HEAD'
        if (!head && request.method !== 'GET') { response.writeHead(405).end(); return }
        if (Object.hasOwn(pages, path)) {
          const [type, text] = pages[path](), body = Buffer.from(text)
          response.writeHead(200, { 'content-type': type, 'cache-control': 'no-store', 'content-length': body.length }).end(head ? undefined : body); return
        }
        const file = assets.get(path)
        if (file === undefined) { response.writeHead(404).end(); return }
        const { size } = statSync(file), range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? ''), start = range ? Number(range[1]) : 0, end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1
        if (start > end) { response.writeHead(416, { 'content-range': `bytes */${size}` }).end(); return }
        response.writeHead(range ? 206 : 200, { 'content-type': TYPES[extname(file).toLowerCase()], 'cache-control': 'no-store', 'accept-ranges': 'bytes', 'content-length': end - start + 1, ...range ? { 'content-range': `bytes ${start}-${end}/${size}` } : {} })
        if (head) { response.end(); return }
        const stream = createReadStream(file, { start, end }); stream.on('error', () => response.destroy()); response.on('close', () => stream.destroy()); stream.pipe(response)
      },
    }), 'startup-screen: files')
  })
}
