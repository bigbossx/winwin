// "12月27日 周日" from a YYYY-MM-DD date.
export function formatDay(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return `${m}月${d}日 周${'日一二三四五六'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}`
}

// YYYY-MM-DD in China time; the server runs in UTC, which is still
// "yesterday" until 08:00.
export function todayInChina(now = new Date()): string {
  return new Date(now.getTime() + 8 * 3600_000).toISOString().slice(0, 10)
}

// Whether text from a URL or a request is a real YYYY-MM-DD date.
export function isDate(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false
  const time = Date.parse(`${text}T00:00:00Z`)
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text)
}
