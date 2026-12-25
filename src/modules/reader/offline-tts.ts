/* 内置离线语音包：sherpa-onnx WASM 引擎 + Piper 声库。
   引擎与 espeak 音素数据来自旧工程的 tts/b64；声库是 public/tts/voices 下的 ONNX。 */

export type OfflineVoice = {
  id: string
  label: string
  model: string
  tokens: string
  sid?: number
}

export const OFFLINE_VOICES: OfflineVoice[] = [
  {
    id: 'hfc',
    label: 'HFC · 美音男声',
    model: 'tts/voices/en_US-hfc_male-medium.onnx',
    tokens: 'tts/voices/en_US-hfc_male-medium.tokens.txt',
    sid: 0
  },
  {
    id: 'vctk225',
    label: 'VCTK p225 · 英音女声',
    model: 'tts/voices/en_GB-vctk-medium.onnx',
    tokens: 'tts/voices/en_GB-vctk-medium.tokens.txt',
    sid: 107
  }
]

export type GeneratedAudio = { samples: Float32Array; sampleRate: number }

type SherpaTts = {
  sampleRate: number
  generate: (config: { text: string; sid?: number; speed?: number }) => GeneratedAudio
  free: () => void
}

type EmscriptenModule = {
  calledRun?: boolean
  onRuntimeInitialized?: () => void
  wasmBinary?: ArrayBuffer
  locateFile?: (path: string) => string
  print?: (...args: unknown[]) => void
  printErr?: (...args: unknown[]) => void
  FS_createPath?: (parent: string, path: string, canRead: boolean, canWrite: boolean) => void
  FS_createDataFile?: (
    parent: string,
    name: string,
    data: Uint8Array,
    canRead: boolean,
    canWrite: boolean,
    canOwn: boolean
  ) => void
  FS_unlink?: (path: string) => void
  [key: string]: unknown
}

type OfflineGlobals = {
  Module?: EmscriptenModule
  createOfflineTts?: (module: EmscriptenModule, config: unknown) => SherpaTts
  __KYB64_WASM?: string
  __KYB64_ESPEAK?: Record<string, string>
}

function globals(): OfflineGlobals {
  return window as unknown as OfflineGlobals
}

/** 离线语音包随应用一起打包，正常情况下始终可用。 */
export function offlineTtsAvailable(): boolean {
  return typeof window !== 'undefined'
}

const loadedScripts = new Set<string>()

function loadScript(src: string): Promise<void> {
  if (loadedScripts.has(src)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = () => {
      loadedScripts.add(src)
      resolve()
    }
    script.onerror = () => reject(new Error(`离线语音资源加载失败：${src}`))
    document.head.append(script)
  })
}

function base64Bytes(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function ensureDir(module: EmscriptenModule, path: string): void {
  try {
    module.FS_createPath?.('/', path, true, true)
  } catch {
    /* 目录已存在 */
  }
}

function writeFile(module: EmscriptenModule, dir: string, name: string, bytes: Uint8Array): void {
  if (!module.FS_createDataFile) throw new Error('语音引擎文件系统不可用')
  try {
    module.FS_unlink?.(`${dir === '/' ? '' : dir}/${name}`)
  } catch {
    /* 文件不存在 */
  }
  module.FS_createDataFile(dir, name, bytes, true, true, true)
}

function writeEspeak(module: EmscriptenModule, files: Record<string, string>): void {
  ensureDir(module, 'espeak-ng-data')
  ensureDir(module, 'espeak-ng-data/lang')
  ensureDir(module, 'espeak-ng-data/voices')
  for (const [rel, data] of Object.entries(files)) {
    const cut = rel.lastIndexOf('/')
    const dir = cut >= 0 ? `/espeak-ng-data/${rel.slice(0, cut)}` : '/espeak-ng-data'
    if (cut >= 0) ensureDir(module, `espeak-ng-data/${rel.slice(0, cut)}`)
    writeFile(module, dir, cut >= 0 ? rel.slice(cut + 1) : rel, base64Bytes(data))
  }
}

function boot(): Promise<OfflineEngine> {
  return new Promise((resolve, reject) => {
    void (async () => {
      try {
        await loadScript('tts/b64/espeak.js')
        await loadScript('tts/b64/wasm.js')
        await loadScript('tts/b64/wrapper.js')
        const g = globals()
        if (!g.__KYB64_WASM || !g.__KYB64_ESPEAK || !g.createOfflineTts) {
          throw new Error('离线语音资源缺失')
        }

        const wasm = base64Bytes(g.__KYB64_WASM)
        const module: EmscriptenModule = {
          wasmBinary: wasm.buffer as ArrayBuffer,
          locateFile: (path) =>
            path && path.endsWith('.data') ? 'data:application/octet-stream;base64,' : path,
          print: () => undefined,
          printErr: (...args) => console.warn('[offline-tts]', ...args)
        }
        g.Module = module

        const runtime = new Promise<void>((done, fail) => {
          const timer = window.setTimeout(() => fail(new Error('离线语音引擎初始化超时')), 60_000)
          module.onRuntimeInitialized = () => {
            window.clearTimeout(timer)
            done()
          }
        })
        await loadScript('tts/b64/loader.js')
        await runtime
        writeEspeak(module, g.__KYB64_ESPEAK)
        resolve(new OfflineEngine(module, g.createOfflineTts))
      } catch (error) {
        reject(error)
      }
    })()
  })
}

class OfflineEngine {
  private readonly module: EmscriptenModule
  private readonly create: (module: EmscriptenModule, config: unknown) => SherpaTts
  private tts: SherpaTts | null = null
  private voiceId = ''
  private voiceSid = 0
  private queue: Promise<void> = Promise.resolve()

  constructor(module: EmscriptenModule, create: (module: EmscriptenModule, config: unknown) => SherpaTts) {
    this.module = module
    this.create = create
  }

  useVoice(id: string): Promise<void> {
    this.queue = this.queue.catch(() => undefined).then(() => this.switchVoice(id))
    return this.queue
  }

  private async switchVoice(id: string): Promise<void> {
    const voice = OFFLINE_VOICES.find((item) => item.id === id) ?? OFFLINE_VOICES[0]
    if (this.tts && this.voiceId === voice.id) return

    const [modelResponse, tokensResponse] = await Promise.all([fetch(voice.model), fetch(voice.tokens)])
    if (!modelResponse.ok || !tokensResponse.ok) {
      throw new Error(`离线语音包加载失败：${voice.label}`)
    }
    const model = new Uint8Array(await modelResponse.arrayBuffer())
    const tokens = new TextEncoder().encode(await tokensResponse.text())

    if (this.tts) {
      this.tts.free()
      this.tts = null
    }
    if (this.voiceId) {
      try {
        this.module.FS_unlink?.(`/${this.voiceId}.onnx`)
      } catch {
        /* 文件不存在 */
      }
      try {
        this.module.FS_unlink?.(`/${this.voiceId}.tokens`)
      } catch {
        /* 文件不存在 */
      }
      this.voiceId = ''
    }
    writeFile(this.module, '/', `${voice.id}.onnx`, model)
    writeFile(this.module, '/', `${voice.id}.tokens`, tokens)

    this.tts = this.create(this.module, {
      offlineTtsModelConfig: {
        offlineTtsVitsModelConfig: {
          model: `/${voice.id}.onnx`,
          tokens: `/${voice.id}.tokens`,
          dataDir: '/espeak-ng-data',
          noiseScale: 0.667,
          noiseScaleW: 0.8,
          lengthScale: 1.0
        },
        numThreads: 1,
        debug: 0,
        provider: 'cpu'
      },
      ruleFsts: '',
      ruleFars: '',
      maxNumSentences: 1
    })
    this.voiceId = voice.id
    this.voiceSid = voice.sid ?? 0
  }

  synth(text: string, rate: number): GeneratedAudio {
    if (!this.tts) throw new Error('离线语音引擎未就绪')
    return this.tts.generate({ text, sid: this.voiceSid, speed: rate })
  }
}

let enginePromise: Promise<OfflineEngine> | null = null

export function getOfflineEngine(voiceId: string): Promise<OfflineEngine> {
  if (!enginePromise) {
    enginePromise = boot().catch((error) => {
      enginePromise = null
      throw error
    })
  }
  return enginePromise.then((engine) => engine.useVoice(voiceId).then(() => engine))
}
