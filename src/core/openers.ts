/**
 * 模块入口注册表：替代 window 全局挂载 + 轮询等待。
 * 分享文件先到、目标模块后挂载时在 pending 队列里等，模块挂载注册的瞬间自动投递，不丢文件；
 * 返回解析/导入是否成功，供 VC 收件箱决定是否清理条目。
 */
let docFileOpener: ((file: File) => Promise<boolean>) | null = null
const pendingDocFiles: Array<{
  file: File
  resolve: (ok: boolean) => void
  reject: (error: unknown) => void
}> = []

export function registerDocFileOpener(opener: ((file: File) => Promise<boolean>) | null): void {
  docFileOpener = opener
  if (!opener) return
  /* 挂载时按到达顺序投递全部排队文件，不能只留最后一个 */
  const queued = pendingDocFiles.splice(0)
  for (const entry of queued) {
    void opener(entry.file).then(entry.resolve, entry.reject)
  }
}

export function openDocFile(file: File): Promise<boolean> {
  if (docFileOpener) return docFileOpener(file)
  return new Promise((resolve, reject) => pendingDocFiles.push({ file, resolve, reject }))
}
