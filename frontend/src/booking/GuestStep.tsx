import { Alert, Anchor, Button, Stack, Text, TextInput, Title } from '@mantine/core'
import { type SubmitEvent, useEffect, useRef, useState } from 'react'
import { type Booking, bookingsCreate } from '../api/generated'
import { type FieldErrors, useFields } from '../forms/useFields'
import BookedTime from './BookedTime'
import CatalogLink from './CatalogLink'
import EventTypeNotFound from './EventTypeNotFound'
import type { ChosenSlot } from './useBookingSteps'

type GuestStepProps = {
  slot: ChosenSlot
  /** What the guest has typed before going to another time. */
  guest: GuestFields
  onGuestChange: (guest: GuestFields) => void
  onOtherTime: () => void
  /** `leftForm`: the guest did not wait for the answer, another step is on the screen. */
  onConflict: (text: string, leftForm: boolean) => void
  onBooked: (booking: Booking, leftForm: boolean) => void
}

export type GuestFields = { guestName: string; guestEmail: string }

const LOST_ANSWER =
  'Не удалось получить ответ. Нажмите „Записаться“ ещё раз: второй записи не появится'

/** Simple checks that need no request. The server repeats them with the same texts. */
function checkGuest({ guestName, guestEmail }: GuestFields) {
  const errors: FieldErrors<GuestFields> = {}
  const name = guestName.trim()
  if (name.length === 0 || name.length > 100) {
    errors.guestName = 'Введите имя: одна строка, не больше 100 символов'
  }
  const email = guestEmail.trim()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.guestEmail = 'Введите email вида name@example.com, не больше 254 символов'
  }
  return errors
}

export default function GuestStep({
  slot,
  guest,
  onGuestChange,
  onOtherTime,
  onConflict,
  onBooked,
}: GuestStepProps) {
  const form = useFields(guest, checkGuest)
  const [failure, setFailure] = useState<string>()
  const [eventTypeGone, setEventTypeGone] = useState(false)
  const [sending, setSending] = useState(false)
  const onScreen = useRef(false)

  useEffect(() => {
    onScreen.current = true
    return () => {
      onScreen.current = false
    }
  }, [])

  function edit(change: Partial<GuestFields>) {
    form.edit(change)
    onGuestChange({ ...form.fields, ...change })
  }

  async function book() {
    const { data, error } = await bookingsCreate({
      body: { eventTypeId: slot.eventType.id, startsAt: slot.startsAt, ...form.fields },
    })
    if (data) {
      onBooked(data, !onScreen.current)
      return
    }
    switch (error?.code) {
      case 'validation-failed':
        setFailure(form.showProblem(error))
        return
      case 'slot-taken':
      case 'slot-started':
        onConflict(error.detail, !onScreen.current)
        return
      case 'event-type-not-found':
        setEventTypeGone(true)
        return
      default:
        // It is unknown whether the booking exists; an exact repeat is safe.
        setFailure(LOST_ANSWER)
    }
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    setFailure(undefined)
    if (!form.validate()) return

    setSending(true)
    await book()
    setSending(false)
  }

  if (eventTypeGone) {
    return (
      <Stack maw={640} mx="auto">
        <CatalogLink />
        <EventTypeNotFound />
      </Stack>
    )
  }
  return (
    <Stack maw={420} mx="auto">
      <Anchor component="button" type="button" ta="left" onClick={onOtherTime}>
        Другое время
      </Anchor>
      <Title order={1}>Ваши данные</Title>
      <BookedTime {...slot} />
      <form noValidate onSubmit={submit}>
        <Stack>
          <TextInput
            label="Имя"
            required
            autoComplete="name"
            value={form.fields.guestName}
            error={form.errors.guestName}
            onChange={(event) => edit({ guestName: event.currentTarget.value })}
          />
          <TextInput
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={form.fields.guestEmail}
            error={form.errors.guestEmail}
            onChange={(event) => edit({ guestEmail: event.currentTarget.value })}
          />
          {failure && (
            <Alert role="alert" color="red">
              {failure}
            </Alert>
          )}
          <Text size="sm" c="dimmed">
            Запись нельзя отменить или перенести, проверьте время и email
          </Text>
          <Button type="submit" loading={sending}>
            Записаться
          </Button>
        </Stack>
      </form>
    </Stack>
  )
}
