/* 浏览器原生朗读（Web Speech API）：不引依赖，只在阅读模块内使用。 */

import { el, showToast } from '../../core/dom'
import { button, openPanel } from '../../core/ui'
import { getOfflineEngine, offlineTtsAvailable, OFFLINE_VOICES } from './offline-tts'
import type { GeneratedAudio } from './offline-tts'

export type TTSSettings = {
  rate: number
  voiceURI: string
  continuous: boolean
}

export type TTSQueueItem = { text: string; index: number }

export type TTSVoiceOption = { id: string; label: string }

export type TTSHooks = {
  getSettings: () => TTSSettings
  onSentence: (index: number) => void
  onStop: () => void
}

export type TTSController = {
  supported: boolean
  native: boolean
  offline: boolean
  voices: () => SpeechSynthesisVoice[]
  voiceList: () => TTSVoiceOption[]
  isSpeaking: () => boolean
  speak: (items: TTSQueueItem[], startIndex: number, single: boolean) => void
  stop: () => void
  destroy: () => void
}

type NativeTtsBridge = {
  speak: (text: string, rate: number) => void
  stop: () => void
  isReady?: () => boolean
}

/* 平板壳层注入的 window.KYTts（Android TextToSpeech） */
function nativeTts(): NativeTtsBridge | null {
  if (typeof window === 'undefined') return null
  const bridge = (window as unknown as { KYTts?: NativeTtsBridge }).KYTts
  return bridge && typeof bridge.speak === 'function' ? bridge : null
}

const STORAGE_KEY = 'kynext_reader_tts_v1'
const RATES: readonly number[] = [0.8, 1.0, 1.2]

export const TTS_RATES = RATES

export const DEFAULT_TTS_SETTINGS: TTSSettings = {
  rate: 1.0,
  voiceURI: '',
  continuous: true
}

export function ttsSupported(): boolean {
  if (typeof window === 'undefined') return false
  if (offlineTtsAvailable()) return true
  if ('speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function') {
    return true
  }
  return !!nativeTts()
}

export function loadTTSSettings(): TTSSettings {
  let parsed: unknown = null
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    parsed = text ? JSON.parse(text) : null
  } catch {
    parsed = null
  }
  const raw = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  const rate =
    typeof raw.rate === 'number' && RATES.indexOf(raw.rate) >= 0 ? raw.rate : DEFAULT_TTS_SETTINGS.rate
  return {
    rate,
    voiceURI: typeof raw.voiceURI === 'string' ? raw.voiceURI : '',
    continuous: typeof raw.continuous === 'boolean' ? raw.continuous : true
  }
}

export function saveTTSSettings(patch: Partial<TTSSettings>): TTSSettings {
  const next = { ...loadTTSSettings(), ...patch }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    showToast('朗读设置保存失败：本机存储不可用，本次会话内有效')
  }
  return next
}

export function englishVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return []
  try {
    return window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith('en'))
  } catch {
    return []
  }
}

type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext }

let offlineReady = false

/** 朗读设置面板：阅读精读与文档精读共用，复用全局 TTS 设置存储。 */
export function openTtsSettingsPanel(options: {
  tts: TTSController
  getSettings: () => TTSSettings
  setSettings: (next: TTSSettings) => void
  onVoicesChange?: (detach: () => void) => void
}): void {
  const { tts, getSettings, setSettings } = options
  const settings = getSettings()
  const body = el('div', { class: 'tts-settings' })

  const rateGroup = el('div', { class: 'tts-rates' })
  const rateButtons: HTMLButtonElement[] = []
  for (const rate of RATES) {
    const rateBtn = button(rate.toFixed(1), {
      size: 's',
      variant: settings.rate === rate ? 'primary' : 'quiet'
    })
    rateBtn.addEventListener('click', () => {
      const next = saveTTSSettings({ rate })
      setSettings(next)
      for (const item of rateButtons) {
        const on = item === rateBtn
        item.classList.toggle('primary', on)
        item.classList.toggle('quiet', !on)
      }
    })
    rateButtons.push(rateBtn)
    rateGroup.append(rateBtn)
  }

  const select = el('select', { class: 'tts-select', 'aria-label': '朗读音色' })
  const note = el('p', { class: 'tts-note' })
  const fillVoices = (): void => {
    const list = tts.voiceList()
    select.replaceChildren()
    if (!list.length) {
      select.append(el('option', { value: '', text: '默认（自动）' }))
      select.value = ''
    } else {
      for (const item of list) {
        select.append(el('option', { value: item.id, text: item.label }))
      }
      const currentSettings = getSettings()
      const fallback = list[0].id
      const current = list.some((item) => item.id === currentSettings.voiceURI)
        ? currentSettings.voiceURI
        : fallback
      select.value = current
      if (!currentSettings.voiceURI) setSettings(saveTTSSettings({ voiceURI: current }))
    }
    note.textContent = tts.offline
      ? '内置离线语音包；首次朗读需要加载几秒。'
      : list.length
        ? ''
        : tts.native
          ? '使用平板系统英文语音，可在系统设置中更换。'
          : '音色由浏览器异步加载，稍候会自动出现。'
  }
  fillVoices()
  select.addEventListener('change', () => {
    setSettings(saveTTSSettings({ voiceURI: select.value }))
  })

  const contBtn = button(settings.continuous ? '连续朗读：开' : '连续朗读：关', {
    size: 's',
    variant: settings.continuous ? 'primary' : 'quiet'
  })
  contBtn.addEventListener('click', () => {
    const next = saveTTSSettings({ continuous: !getSettings().continuous })
    setSettings(next)
    contBtn.textContent = next.continuous ? '连续朗读：开' : '连续朗读：关'
    contBtn.classList.toggle('primary', next.continuous)
    contBtn.classList.toggle('quiet', !next.continuous)
  })

  body.append(
    el('div', { class: 'tts-row' }, el('span', { class: 'tts-label', text: '语速' }), rateGroup),
    el(
      'div',
      { class: 'tts-row tts-row-col' },
      el('span', { class: 'tts-label', text: '音色' }),
      select,
      note
    ),
    el('div', { class: 'tts-row' }, el('span', { class: 'tts-label', text: '连续朗读' }), contBtn)
  )

  const synth = window.speechSynthesis
  if (synth) {
    const onVoices = (): void => {
      if (!select.isConnected) {
        synth.removeEventListener('voiceschanged', onVoices)
        return
      }
      fillVoices()
    }
    synth.addEventListener('voiceschanged', onVoices)
    options.onVoicesChange?.(() => synth.removeEventListener('voiceschanged', onVoices))
  }

  const close = openPanel({
    title: '朗读设置',
    subtitle: '语速、音色与是否连续朗读',
    body,
    footer: [button('完成', { variant: 'primary', onclick: () => close() })]
  })
}

export function createTTS(hooks: TTSHooks): TTSController {
  /* 有内置语音包时优先用它，不再走系统 TTS / Web Speech。 */
  const offline = offlineTtsAvailable()
  const synth =
    !offline &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
      ? window.speechSynthesis
      : null
  const native = !offline && !synth ? nativeTts() : null
  const supported = offline || !!synth || !!native
  let voices = synth ? englishVoices() : []
  let queue: TTSQueueItem[] = []
  let cursor = 0
  let session = 0
  let nativeSession = 0
  let active = false
  let audioCtx: AudioContext | null = null
  let source: AudioBufferSourceNode | null = null

  const onVoicesChanged = (): void => {
    voices = englishVoices()
  }
  synth?.addEventListener('voiceschanged', onVoicesChanged)

  function getVoices(): SpeechSynthesisVoice[] {
    if (!voices.length) voices = englishVoices()
    return voices
  }

  function voiceList(): TTSVoiceOption[] {
    if (offline) return OFFLINE_VOICES.map((item) => ({ id: item.id, label: item.label }))
    return getVoices().map((voice) => ({ id: voice.voiceURI, label: voice.name }))
  }

  function reset(): void {
    active = false
    queue = []
    cursor = 0
    session += 1
  }

  function finish(): void {
    reset()
    hooks.onStop()
  }

  function ensureAudio(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!audioCtx) {
      const Ctor = window.AudioContext || (window as AudioWindow).webkitAudioContext
      if (!Ctor) return null
      audioCtx = new Ctor()
    }
    void audioCtx.resume()
    return audioCtx
  }

  function playOffline(audio: GeneratedAudio, cancelled: () => boolean): Promise<void> {
    return new Promise((resolve) => {
      const ctx = ensureAudio()
      if (!ctx || cancelled()) {
        resolve()
        return
      }
      const buffer = ctx.createBuffer(1, audio.samples.length, audio.sampleRate)
      buffer.copyToChannel(audio.samples as Float32Array<ArrayBuffer>, 0)
      const node = ctx.createBufferSource()
      node.buffer = buffer
      node.connect(ctx.destination)
      source = node
      let done = false
      const donePlay = (): void => {
        if (done) return
        done = true
        if (source === node) source = null
        resolve()
      }
      node.onended = donePlay
      node.start()
      if (cancelled()) {
        try {
          node.stop()
        } catch {
          /* 已结束 */
        }
        donePlay()
      }
    })
  }

  async function speakOffline(items: TTSQueueItem[]): Promise<void> {
    const mine = ++session
    active = true
    const settings = hooks.getSettings()
    if (!offlineReady) showToast('正在加载离线语音包…')
    try {
      const engine = await getOfflineEngine(settings.voiceURI || OFFLINE_VOICES[0].id)
      offlineReady = true
      if (mine !== session || !active) return

      /* 先合成第一句；之后一边播一边合成下一句，避免句间空档 */
      let next = engine.synth(items[0].text, settings.rate)
      for (let i = 0; i < items.length; i += 1) {
        if (mine !== session || !active) return
        const audio = next
        hooks.onSentence(items[i].index)
        if (i + 1 < items.length) next = engine.synth(items[i + 1].text, settings.rate)
        await playOffline(audio, () => mine !== session || !active)
      }
      if (mine === session) finish()
    } catch (error) {
      if (mine === session) {
        finish()
        showToast(error instanceof Error ? error.message : '离线朗读失败')
      }
    }
  }

  function advance(): void {
    if (!active) return
    cursor += 1
    if (cursor >= queue.length) finish()
    else speakCurrent()
  }

  /* 原生 TTS 读完一句会调用这个全局回调 */
  const nativeDone = (): void => {
    if (!native || !active || nativeSession !== session) return
    advance()
  }

  function speakCurrent(): void {
    if (!active) return
    if (cursor >= queue.length) {
      finish()
      return
    }
    const item = queue[cursor]
    const settings = hooks.getSettings()
    hooks.onSentence(item.index)

    if (synth) {
      const utter = new SpeechSynthesisUtterance(item.text)
      utter.lang = 'en-US'
      utter.rate = settings.rate
      const voice = getVoices().find((v) => v.voiceURI === settings.voiceURI)
      if (voice) utter.voice = voice

      const mine = session
      utter.onend = (): void => {
        if (mine !== session || !active) return
        advance()
      }
      utter.onerror = (): void => {
        if (mine !== session || !active) return
        finish()
      }
      synth.speak(utter)
      return
    }

    if (native) {
      nativeSession = session
      native.speak(item.text, settings.rate)
    }
  }

  function stop(): void {
    const wasActive = active
    reset()
    if (synth) synth.cancel()
    native?.stop()
    if (source) {
      try {
        source.stop()
      } catch {
        /* 已结束 */
      }
      source = null
    }
    if (wasActive) hooks.onStop()
  }

  function speak(items: TTSQueueItem[], startIndex: number, single: boolean): void {
    if (!supported || !items.length) return
    const from = Math.max(0, Math.min(items.length - 1, startIndex))
    const picked = items.slice(from, single ? from + 1 : items.length)
    if (!picked.length) return

    if (offline) {
      /* 在点击事件里先解锁音频，后面即使等语音包加载完也能正常出声 */
      ensureAudio()
      if (source) {
        try {
          source.stop()
        } catch {
          /* 已结束 */
        }
        source = null
      }
      reset()
      void speakOffline(picked)
      return
    }

    /* 换句/重读时先取消当前队列，但不触发 onStop，交给新的 onSentence 接管高亮 */
    reset()
    if (synth) synth.cancel()
    native?.stop()
    queue = picked
    cursor = 0
    active = true
    if (native) {
      ;(window as unknown as { __kyTtsDone?: () => void }).__kyTtsDone = nativeDone
    }
    speakCurrent()
  }

  function destroy(): void {
    stop()
    if (synth) {
      synth.cancel()
      synth.removeEventListener('voiceschanged', onVoicesChanged)
    }
    if (native) {
      native.stop()
      const holder = window as unknown as { __kyTtsDone?: () => void }
      if (holder.__kyTtsDone === nativeDone) holder.__kyTtsDone = undefined
    }
    if (audioCtx) {
      void audioCtx.close()
      audioCtx = null
    }
    source = null
    voices = []
  }

  return {
    supported,
    native: !!native,
    offline,
    voices: getVoices,
    voiceList,
    isSpeaking: () => active,
    speak,
    stop,
    destroy
  }
}
