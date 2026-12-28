/* 引导代码：先盖上一层黑底，再去取画面。任何一步出问题都直接让开，不挡住群星。 */

/* 这个函数会变成文本放进页面里运行，所以不能引用外面的东西。 */
function boot({ base, config, files, again }) {
  if (document.getElementById('star-startup')) return
  // 只在启动时播：刷新页面不算启动。系统关掉了动画效果时也不播
  if (!again && (performance.getEntriesByType('navigation')[0]?.type === 'reload' || matchMedia('(prefers-reduced-motion: reduce)').matches)) return
  const root = document.createElement('div'), made = []
  root.id = 'star-startup'; root.dataset.at = Math.round(performance.now()); root.tabIndex = -1; root.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#03060f;outline:0'
  // 右上角最小化、最大化、关闭三个按钮一直留着，只是换成和画面相配的颜色
  const caption = document.createElement('style'), paint = color => { caption.textContent = `body > span[style*="--dsw-specific-sidebar-fill"]{background-color:rgba(0,0,0,0) !important;color:${color} !important}` }
  // 授权画面跟着群星的深浅色走，按钮也要跟着换
  let paper = false
  const tone = () => paint(paper && !document.body.hasAttribute('data-ds-dark-theme') ? '#2a2c30' : '#dbe6ee'), theme = new MutationObserver(tone)
  theme.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
  tone(); document.head.append(caption); document.body.append(root)
  let last = null, over = false, guard = 0
  const SIGNS = ['focus', 'pointermove', 'pointerdown', 'keydown']
  // 群星加载好会把光标放进输入框；先记下来，动画结束再还给它
  const hold = event => { if (!root.contains(event.target)) { last = event.target; root.focus({ preventScroll: true }) } }
  document.addEventListener('focusin', hold, true); if (document.activeElement && document.activeElement !== document.body) last = document.activeElement; root.focus({ preventScroll: true })
  const end = () => {
    if (over) return
    over = true; clearTimeout(guard); theme.disconnect(); document.removeEventListener('focusin', hold, true); for (const type of SIGNS) removeEventListener(type, begin, true); root.remove(); caption.remove()
    for (const node of made) node.remove()
    for (const key of ['StarArt', 'StarRocks', 'StarBlast', 'StarPanel', 'StarSound', 'StarAuthorize', 'StarStartup']) delete globalThis[key]
    if (last?.isConnected) last.focus({ preventScroll: true })
  }
  /** 群星的加载页还在，就是还没准备好；最多等 20 秒。 */
  const ready = () => new Promise(resolve => { const from = performance.now(), look = () => { if (over || !document.querySelector('[data-st3llari-boot]') || performance.now() - from > 20000) resolve(); else setTimeout(look, 60) }; look() })
  // 群星自己启动失败时马上让开，好让你看到错误
  const failed = setInterval(() => { if (over) clearInterval(failed); else { const page = document.querySelector('[data-st3llari-boot]'); if (page && !page.querySelector('[data-st3llari-boot-spinner]')) { clearInterval(failed); end() } } }, 500)
  let started = false
  // 缩在托盘里启动时，页面分不出窗口有没有打开，所以要等窗口拿到焦点，或者有人在上面动了鼠标、按了键，才开始播、才出声
  function begin(event) {
    if (started || over || (event ? event.type === 'focus' && event.target !== window : !document.hasFocus())) return
    started = true; clearTimeout(tip); root.textContent = ''
    guard = setTimeout(() => { if (!root.scene) end() }, 10000)
    root.addEventListener('star-act', event => { if (event.detail >= 4) setTimeout(() => { if (!over) { paper = true; tone() } }, event.detail === 4 ? 2100 : 0) })
    const add = (tag, set) => new Promise((resolve, reject) => { const node = Object.assign(document.createElement(tag), set); node.onload = resolve; node.onerror = () => reject(new Error('取不到 ' + (set.src ?? set.href))); made.push(node); document.head.append(node) })
    Promise.all([add('link', { rel: 'stylesheet', href: base + 'scene.css' }), add('script', { src: base + 'scene.js' })])
      .then(() => { if (!over) root.scene = globalThis.StarStartup({ root, base, config, files, ready, onEnd: end }) })
      .catch(error => { console.error('开屏动画没有播放：', error); end() })
  }
  // 窗口开着但没拿到焦点（比如你正在别的软件里打字）时，给一句提示
  const tip = setTimeout(() => { if (!started && !over) root.innerHTML = '<div style="position:absolute;inset:0;margin:auto;height:24px;text-align:center;color:#8fd6e6;font:15px/24px &quot;Microsoft YaHei&quot;,sans-serif;letter-spacing:.2em">动一下鼠标，开始</div>' }, 1500)
  for (const type of SIGNS) addEventListener(type, begin, true)
  begin()
}

/** 生成放进页面的代码。 */
export const bootstrap = options => `(${boot})(${JSON.stringify(options).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029')})`
