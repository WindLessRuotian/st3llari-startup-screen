/* 放声音。files 是 { 名字: 地址 }；缺哪个就静音，不影响画面。 */
(function () {
  'use strict'
  function create(files, volume = .8) {
    const context = new AudioContext({ latencyHint: 'interactive' }), master = context.createGain(), guard = context.createDynamicsCompressor()
    guard.threshold.value = -6; guard.ratio.value = 12; guard.attack.value = .002; guard.release.value = .15
    master.gain.value = volume; master.connect(guard); const effects = context.createGain(); effects.connect(master)
    const SPOKEN = /^(line-\d|fly|jump|base)$/; let speaker = null; guard.connect(context.destination)
    const buffers = {}, loops = {}, live = new Set(), wanted = {}, log = []; let muted = false, closed = false
    const ready = Promise.all(Object.entries(files).map(async ([name, url]) => { try { buffers[name] = await context.decodeAudioData(await (await fetch(url)).arrayBuffer()) } catch (error) { console.warn('声音打不开：' + name, error) } })).then(() => { for (const name in wanted) if (wanted[name]) startLoop(name, wanted[name]) })
    // 浏览器要等用户点一下或按一下键才准出声
    const wake = () => { if (!closed && !document.hidden) context.resume() }
    for (const type of ['pointerdown', 'keydown']) addEventListener(type, wake, true)
    const sleep = () => { if (closed) return; if (document.hidden) context.suspend(); else context.resume() }
    document.addEventListener('visibilitychange', sleep)

    /** 放一次。返回放完时的毫秒数；没有这个声音就返回 null。 */
    function play(name, { gain = 1, rate = 1, pan = 0 } = {}) {
      const buffer = buffers[name]; if (!buffer || closed) return null
      log.push(name); if (context.state !== 'running') { wake(); if (context.state === 'suspended' && !navigator.userActivation?.hasBeenActive) return null }
      const source = context.createBufferSource(), g = context.createGain(), p = context.createStereoPanner(); source.buffer = buffer; source.playbackRate.value = rate; g.gain.value = gain; p.pan.value = Math.max(-1, Math.min(1, pan))
      const spoken = SPOKEN.test(name); source.connect(g); g.connect(p); p.connect(spoken ? master : effects)
      if (spoken) { // 台词一次只有一句；说话时其他声音压低，说完再回来
        if (speaker) { speaker.g.gain.setTargetAtTime(0, context.currentTime, .05); try { speaker.source.stop(context.currentTime + .25) } catch { /* 已经停了 */ } }
        effects.gain.cancelScheduledValues(context.currentTime); effects.gain.setTargetAtTime(.38, context.currentTime, .08); speaker = { source, g }
      }
      const one = { source, g }; live.add(one); source.start()
      return new Promise(resolve => { const t = performance.now(); let done = false; const end = () => { if (done) return; done = true; live.delete(one); if (speaker?.source === source) { speaker = null; effects.gain.setTargetAtTime(1, context.currentTime, .35) } resolve(performance.now() - t) }; source.onended = end; setTimeout(end, buffer.duration / rate * 1000 + 400) })
    }
    function startLoop(name, gain) {
      wanted[name] = gain; if (closed) return
      if (loops[name]) { loops[name].g.gain.setTargetAtTime(gain, context.currentTime, .3); return }
      if (!buffers[name]) return
      const source = context.createBufferSource(), g = context.createGain(); source.buffer = buffers[name]; source.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(gain, context.currentTime, .5); source.connect(g); g.connect(effects); source.start(); loops[name] = { source, g }; log.push(name)
    }
    function stopLoop(name, seconds = .6) { wanted[name] = 0; const one = loops[name]; if (!one) return; delete loops[name]; one.g.gain.cancelScheduledValues(context.currentTime); one.g.gain.setTargetAtTime(0, context.currentTime, seconds / 4); one.source.stop(context.currentTime + seconds) }
    /** 全部淡出。 */
    function hush(seconds = .3) { for (const name of Object.keys(loops)) stopLoop(name, seconds); for (const { source, g } of live) { g.gain.setTargetAtTime(0, context.currentTime, seconds / 4); try { source.stop(context.currentTime + seconds) } catch { /* 已经停了 */ } } }
    return {
      play, loop: startLoop, stopLoop, hush, ready, log, context, output: guard,
      mute(on = !muted) { muted = on; master.gain.setTargetAtTime(on ? 0 : volume, context.currentTime, .03); return muted },
      close() { closed = true; for (const type of ['pointerdown', 'keydown']) removeEventListener(type, wake, true); document.removeEventListener('visibilitychange', sleep); context.close() },
    }
  }
  globalThis.StarSound = { create }
})()
