// PROTOTYPE: заглушка вместо API. «Сейчас» зафиксировано: среда 23.12.2026, 14:20 (Europe/Minsk).
export type EventType = { id: string; title: string; description?: string; minutes: number }
export type Day = { iso: string; date: Date }
export type Booking = { type: EventType; iso: string; start: number; name: string; email: string }

export const TIME_ZONE = 'Europe/Minsk'
const TODAY = Date.UTC(2026, 11, 23)
const NOW = 14 * 60 + 20
const OPEN = 9 * 60
const CLOSE = 18 * 60

export const eventTypes: EventType[] = [
  { id: 'intro', title: 'Знакомство', description: 'Коротко обсудим задачу.', minutes: 15 },
  {
    id: 'consultation',
    title: 'Консультация',
    description: 'Разберём ваш вопрос и наметим следующие шаги.',
    minutes: 30,
  },
  { id: 'code-review', title: 'Разбор кода', minutes: 60 },
  {
    id: 'mentoring',
    title: 'Менторская сессия',
    description:
      'Подробная работа над вашим проектом.\n\nПеред звонком подготовьте:\n— ссылку на репозиторий;\n— список вопросов, самые важные сверху;\n— пару слов о том, что уже пробовали.\n\nЕсли тема большая, начните с консультации: за полчаса станет понятно, нужна ли длинная сессия и на что её потратить.',
    minutes: 90,
  },
]

export const days: Day[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(TODAY + i * 86_400_000)
  return { iso: date.toISOString().slice(0, 10), date }
})

type Busy = [start: number, end: number]
const busy: Record<string, Busy[]> = {
  '2026-12-23': [[900, 960]],
  '2026-12-24': [
    [600, 630],
    [660, 750],
    [840, 900],
  ],
  '2026-12-25': [[OPEN, CLOSE]],
  '2026-12-28': [[540, 960]],
  '2026-12-30': [
    [570, 600],
    [780, 870],
  ],
  '2027-01-01': [[OPEN, 1035]],
}

export function occupy(iso: string, start = OPEN, end = CLOSE) {
  busy[iso] = [...(busy[iso] ?? []), [start, end]]
}

/** Все начала на Сетке слотов; free=false — занято, прошло или не помещается рядом с Записью. */
export function gridFor(day: Day, minutes: number) {
  const weekday = day.date.getUTCDay()
  if (weekday === 0 || weekday === 6) return []
  const result: { start: number; free: boolean }[] = []
  for (let start = OPEN; start + minutes <= CLOSE; start += 15) {
    const past = day.iso === days[0].iso && start <= NOW
    const taken = (busy[day.iso] ?? []).some(([s, e]) => start < e && s < start + minutes)
    result.push({ start, free: !past && !taken })
  }
  return result
}

export const slotsFor = (day: Day, minutes: number) =>
  gridFor(day, minutes)
    .filter((s) => s.free)
    .map((s) => s.start)

export const time = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const range = (start: number, minutes: number) => `${time(start)}–${time(start + minutes)}`

const fmt = (options: Intl.DateTimeFormatOptions) => (iso: string) =>
  new Intl.DateTimeFormat('ru', { ...options, timeZone: 'UTC' }).format(new Date(iso))
const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1)
const long = fmt({ weekday: 'long', day: 'numeric', month: 'long' })
export const longDay = (iso: string) => capitalize(long(iso))
export const weekdayShort = fmt({ weekday: 'short' })
export const dayMonth = fmt({ day: 'numeric', month: 'short' })
export const zoneLabel = 'Время по Минску (UTC+3)'
