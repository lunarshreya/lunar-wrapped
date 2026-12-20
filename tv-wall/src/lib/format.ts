export function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString('en-US')
}

export function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2
  }
  return sorted[mid]
}

export function cleanCopy(value: string): string {
  const cleaned = value
    .replaceAll('\u2014', ', ')
    .replaceAll('\u2013', '-')
    .replace(/@([A-Za-z0-9_]+)/g, '$1')
    .replaceAll('@', '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  if (/^(?:👀\s*)?x\.com\//i.test(cleaned)) return 'Shared a post from the feed'
  return cleaned
    .replace(/\bme and are\b/gi, 'me and the team are')
    .replace(/\bme and just\b/gi, 'me and the team just')
    .replace(/\bproud of the Creator(?: Wire work)+\b/gi, 'proud of the Creator Wire work')
    .replace(/\bproud of the Creator\b(?! Wire work)/gi, 'proud of the Creator Wire work')
}

export function excerptCopy(value: string, max: number): string {
  const clipped = clipWords(value, max)
  if (/[.!?…]"?$/.test(clipped) || /\p{Extended_Pictographic}$/u.test(clipped)) return clipped
  return `${clipped}…`
}

export function displayPost(value: string): string {
  return cleanCopy(value)
}

export function clipWords(value: string, max: number): string {
  const text = displayPost(value)
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > Math.floor(max * 0.55) ? cut.slice(0, lastSpace) : cut).trim()}…`
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function monthDays(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function firstWeekdayMonday(year: number, month: number): number {
  const js = new Date(year, month - 1, 1).getDay()
  return js === 0 ? 6 : js - 1
}

export function isSafeImageUrl(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.startsWith('/')) return true
  if (trimmed.startsWith('data:image/')) return true
  try {
    const url = new URL(trimmed)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}
