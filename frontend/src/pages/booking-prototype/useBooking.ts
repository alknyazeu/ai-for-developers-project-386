import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { type Booking, type EventType, days, occupy, slotsFor } from './data'

export type Scenario = 'ok' | 'conflict' | 'dayfull' | 'past' | 'noreply'

/** PROTOTYPE: общее поведение из решённых тикетов; раскладка у каждого варианта своя. */
export function useBooking(type: EventType) {
  const [params, setParams] = useSearchParams()
  const scenario = (params.get('scenario') ?? 'ok') as Scenario
  const [iso, setIso] = useState(
    () => (days.find((d) => slotsFor(d, type.minutes).length > 0) ?? days[0]).iso,
  )
  const [slot, setSlot] = useState<number | null>(null)
  const [name, setNameRaw] = useState('')
  const [email, setEmailRaw] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [pending, setPending] = useState(false)
  /** Сообщение над списком Слотов: время заняли или прошло. */
  const [slotMessage, setSlotMessage] = useState<string | null>(null)
  /** Сообщение у кнопки: ответ не пришёл. */
  const [sendMessage, setSendMessage] = useState<string | null>(null)
  const [booked, setBooked] = useState<Booking | null>(null)

  const day = days.find((d) => d.iso === iso)!

  function submit(onBooked?: (b: Booking) => void) {
    if (slot === null) return
    const found: typeof errors = {}
    if (!name.trim()) found.name = 'Укажите имя'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      found.email = 'Укажите email в виде name@example.com'
    setErrors(found)
    if (found.name || found.email) return

    setPending(true)
    setSendMessage(null)
    setTimeout(() => {
      setPending(false)
      if (scenario !== 'ok') {
        // Сценарий срабатывает один раз, повторная отправка проходит.
        setParams(
          (p) => {
            p.delete('scenario')
            return p
          },
          { replace: true },
        )
      }
      if (scenario === 'noreply') {
        setSendMessage(
          'Не удалось получить ответ. Нажмите «Записаться» ещё раз: второй записи не появится',
        )
        return
      }
      if (scenario !== 'ok') {
        if (scenario === 'dayfull') occupy(iso)
        else occupy(iso, slot, slot + 15)
        setSlot(null)
        setSlotMessage(
          scenario === 'past'
            ? 'Это время уже прошло, выберите другое'
            : 'Это время только что заняли. Выберите другое',
        )
        return
      }
      occupy(iso, slot, slot + type.minutes)
      const booking = { type, iso, start: slot, name: name.trim(), email: email.trim() }
      setBooked(booking)
      onBooked?.(booking)
    }, 700)
  }

  return {
    type,
    day,
    slots: slotsFor(day, type.minutes),
    slot,
    name,
    email,
    errors,
    pending,
    slotMessage,
    sendMessage,
    booked,
    submit,
    pickDay(next: string) {
      setIso(next)
      setSlot(null)
      setSlotMessage(null)
      setSendMessage(null)
    },
    pickSlot(next: number | null, nextIso = iso) {
      setIso(nextIso)
      setSlot(next)
      setSlotMessage(null)
      setSendMessage(null)
    },
    setName(v: string) {
      setNameRaw(v)
      setErrors((e) => ({ ...e, name: undefined }))
    },
    setEmail(v: string) {
      setEmailRaw(v)
      setErrors((e) => ({ ...e, email: undefined }))
    },
    reset() {
      setBooked(null)
      setSlot(null)
    },
  }
}
export type BookingState = ReturnType<typeof useBooking>
