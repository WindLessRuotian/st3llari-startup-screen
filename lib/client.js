/* 群星开屏动画：设置页。显示在“插件”页里这个插件自己的详情页上。 */
window.__ModuleLoader__.load({ id: 'st3llari-startup-screen', factory: (require) => {
  const { createElement: h, useState, useSyncExternalStore, useEffect } = require('react')
  const { Switch, Input, Button } = require('@st3llari/client-ui-primitives/client')
  const ENTRY = 'startup-screen'
  const FIELDS = ['enabled', 'sound', 'voice', 'volume', 'identity', 'identityId', 'accessLevel']
  const WORDS = {
    zh: {
      enabled: '启动时播放', enabledHint: '关掉以后，群星启动时直接进界面。', sound: '声音', soundHint: '引擎、激光、爆炸这些音效。', voice: '台词', voiceHint: '舰载 AI 的播报。要先放进台词文件，见说明。', volume: '音量',
      identity: '怎么称呼你', identityHint: '显示在身份确认和最后的欢迎里。', identityId: '身份编号', accessLevel: '权限等级', again: '现在看一遍', againHint: '改动会自动保存，下次启动群星时生效。', reset: '恢复默认设置',
      unavailable: '插件没有在运行，暂时不能设置。', failed: '没有保存成功，请再试一次。',
    },
    en: {
      enabled: 'Play at startup', enabledHint: 'When off, St3llari opens straight into its interface.', sound: 'Sound', soundHint: 'Engine, laser and explosion effects.', voice: 'Voice lines', voiceHint: 'Announcements by the ship AI. Needs voice files, see the README.', volume: 'Volume',
      identity: 'Your name', identityHint: 'Shown at the identity check and in the welcome.', identityId: 'ID number', accessLevel: 'Access level', again: 'Play now', againHint: 'Changes are saved at once and apply the next time St3llari starts.', reset: 'Reset to defaults',
      unavailable: 'The plugin is not running, so it cannot be configured now.', failed: 'That was not saved. Please try again.',
    },
  }
  const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '12px 0', borderBottom: '1px solid var(--dsw-alias-border-l2)' }
  const soft = { fontSize: 12, lineHeight: '18px', color: 'var(--dsw-alias-label-tertiary)' }

  function Row({ label, hint, children }) {
    return h('div', { style: row }, h('div', null, h('div', { style: { fontSize: 14, lineHeight: '22px', color: 'var(--dsw-alias-label-primary)' } }, label), hint && h('div', { style: soft }, hint)), children)
  }
  /** 文字和音量在松手或离开时才保存，免得每打一个字就存一次。 */
  function Draft({ value, disabled, label, save, ...rest }) {
    const [draft, setDraft] = useState(value)
    useEffect(() => { setDraft(value) }, [value])
    const commit = () => { if (draft !== value) save(draft) }
    return h(Input, { value: draft, disabled, 'aria-label': label, style: { width: 160 }, onChange: event => setDraft(event.target.value), onBlur: commit, onKeyDown: event => { if (event.key === 'Enter') commit() }, ...rest })
  }
  function Volume({ value, disabled, label, save }) {
    const [draft, setDraft] = useState(value)
    useEffect(() => { setDraft(value) }, [value])
    const commit = () => { if (draft !== value) save(draft) }
    return h('span', { style: { display: 'flex', alignItems: 'center', gap: 10 } }, h('input', { type: 'range', min: 0, max: 100, step: 5, value: draft, disabled, 'aria-label': label, style: { width: 160, accentColor: 'var(--dsw-alias-brand-primary)' }, onChange: event => setDraft(Number(event.target.value)), onPointerUp: commit, onKeyUp: commit, onBlur: commit }), h('span', { style: { ...soft, width: 34, textAlign: 'right' } }, draft + '%'))
  }

  function Settings({ form, language }) {
    const state = useSyncExternalStore(form.subscribe.bind(form), form.getSnapshot.bind(form)), [failed, setFailed] = useState(false)
    const t = key => (WORDS[language().startsWith('zh') ? 'zh' : 'en'])[key]
    if (state.status !== 'ready') return state.status === 'loading' ? null : h('p', { style: soft }, t('unavailable'))
    const { value } = state, locked = !state.writable
    const save = field => next => { form.set(field, next).then(ok => setFailed(!ok), () => setFailed(true)) }
    const flip = (field, off) => h(Switch, { checked: value[field], disabled: locked || off === true, label: t(field), onChange: save(field) })
    const reset = () => { form.mutate(FIELDS.map(field => ({ op: 'unset', path: [field] }))).then(ok => setFailed(!ok), () => setFailed(true)) }
    const play = () => { const script = document.createElement('script'); script.src = '/startup-screen/again.js?' + Date.now(); script.onload = script.onerror = () => script.remove(); document.head.append(script) }
    return h('div', { 'data-startup-screen-settings': '' },
      h(Row, { label: t('enabled'), hint: t('enabledHint') }, flip('enabled')),
      h(Row, { label: t('sound'), hint: t('soundHint') }, flip('sound')),
      h(Row, { label: t('voice'), hint: t('voiceHint') }, flip('voice', !value.sound)),
      h(Row, { label: t('volume') }, h(Volume, { value: value.volume, disabled: locked || !value.sound, label: t('volume'), save: save('volume') })),
      h(Row, { label: t('identity'), hint: t('identityHint') }, h(Draft, { value: value.identity, disabled: locked, label: t('identity'), maxLength: 24, save: save('identity') })),
      h(Row, { label: t('identityId') }, h(Draft, { value: value.identityId, disabled: locked, label: t('identityId'), maxLength: 12, save: save('identityId') })),
      h(Row, { label: t('accessLevel') }, h(Draft, { value: value.accessLevel, disabled: locked, label: t('accessLevel'), maxLength: 12, save: save('accessLevel') })),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 12, paddingTop: 14 } }, h(Button, { variant: 'outline', onClick: play }, t('again')), h(Button, { disabled: locked, onClick: reset }, t('reset')), h('span', { style: soft, role: 'status' }, failed ? t('failed') : t('againHint'))))
  }

  return {
    inject: ['slots', 'configForms'],
    apply(ctx) {
      const form = ctx.configForms.get(ENTRY), language = () => document.documentElement.lang || navigator.language
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({ name: 'plugins.bundle.config', key: 'st3llari-startup-screen' }, () => h(Settings, { form, language })))
    },
  }
} })
