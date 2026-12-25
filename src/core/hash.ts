/**
 * DJB2 哈希（base36 输出）：各模块落盘 id 的统一算法。
 * 算法不可变——id 已存入 localStorage，改算法会让存量记录与重新导入对不上。
 */
export function djb2(text: string): string {
  let h = 5381
  for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0
  return h.toString(36)
}
