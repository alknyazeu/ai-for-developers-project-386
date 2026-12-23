import { screen, waitFor } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import type { CreateBooking } from './api/generated'
import {
  bookingFails,
  bookingFindsInvalid,
  bookingFindsNoEventType,
  bookingFindsSlotStarted,
  bookingFindsSlotTaken,
  bookingNeverAnswers,
  BOOKINGS_PATH,
  bookingSucceeds,
} from './test/bookings'
import { catalogReplies, doctorVisit, slotsReply } from './test/eventTypes'
import { renderInTab } from './test/render'
import { server } from './test/server'

const name = () => screen.getByRole('textbox', { name: 'Имя' })
const email = () => screen.getByRole('textbox', { name: 'Email' })
const submit = () => screen.getByRole('button', { name: 'Записаться' })

async function chooseSlot(user: UserEvent) {
  await user.click(await screen.findByRole('button', { name: '10:00' }))
}

async function introduce(user: UserEvent) {
  await user.type(name(), 'Анна Иванова')
  await user.type(email(), 'anna@example.com')
}

describe('Booking page: guest details and confirmation', () => {
  beforeEach(() =>
    server.use(
      catalogReplies([doctorVisit]),
      slotsReply(doctorVisit, { starts: { '2026-12-24': ['10:00', '10:30'] } }),
    ),
  )

  it('shows what is being booked and warns that it cannot be undone', async () => {
    const { user } = renderInTab('/booking/doctor-visit')

    await chooseSlot(user)

    expect(screen.getByText('Запись к врачу, 30 минут')).toBeVisible()
    expect(screen.getByText('четверг, 24 декабря, 10:00–10:30')).toBeVisible()
    expect(screen.getByText('Europe/Minsk (UTC+3)')).toBeVisible()
    expect(
      screen.getByText('Запись нельзя отменить или перенести, проверьте время и email'),
    ).toBeVisible()
    expect(window.location.pathname).toBe('/booking/doctor-visit')

    await user.click(screen.getByRole('button', { name: 'Другое время' }))
    expect(await screen.findByRole('button', { name: '10:30' })).toBeVisible()
  })

  it('books the slot and shows the confirmation', async () => {
    let sent: CreateBooking | undefined
    server.use(
      http.post(BOOKINGS_PATH, async ({ request }) => {
        sent = (await request.clone().json()) as CreateBooking
      }),
      bookingSucceeds(doctorVisit, '2026-12-24T10:30:00+03:00'),
    )
    const { user, reload } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await introduce(user)

    await user.click(submit())

    const expectConfirmation = async () => {
      expect(await screen.findByRole('heading', { level: 1, name: 'Вы записаны' })).toBeVisible()
      expect(screen.getByText('четверг, 24 декабря, 10:00–10:30')).toBeVisible()
      expect(screen.getByText('Europe/Minsk (UTC+3)')).toBeVisible()
      expect(screen.getByText('Запись к врачу, 30 минут')).toBeVisible()
      expect(screen.getByText('Анна Иванова')).toBeVisible()
      expect(screen.getByText('anna@example.com')).toBeVisible()
      expect(screen.getByText('Письма не будет: сохраните дату и время')).toBeVisible()
    }
    await expectConfirmation()
    expect(sent).toEqual({
      eventTypeId: 'doctor-visit',
      startsAt: '2026-12-24T10:00:00+03:00',
      guestName: 'Анна Иванова',
      guestEmail: 'anna@example.com',
    })

    reload()
    await expectConfirmation()

    await user.click(screen.getByRole('link', { name: 'Записаться ещё раз' }))
    expect(await screen.findByRole('heading', { name: 'Запись на звонок' })).toBeVisible()
  })

  it('treats a repeated request as a success', async () => {
    server.use(bookingSucceeds(doctorVisit, '2026-12-24T10:30:00+03:00', 200))
    const { user } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await introduce(user)

    await user.click(submit())

    expect(await screen.findByRole('heading', { name: 'Вы записаны' })).toBeVisible()
  })

  it('puts the confirmation in place of the form in the history', async () => {
    server.use(bookingSucceeds(doctorVisit, '2026-12-24T10:30:00+03:00'))
    const { user } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await introduce(user)

    await user.click(submit())
    await screen.findByRole('heading', { name: 'Вы записаны' })

    window.history.back()
    expect(await screen.findByRole('group', { name: 'День' })).toBeVisible()
    expect(screen.queryByRole('textbox', { name: 'Имя' })).not.toBeInTheDocument()
  })

  it('still shows the confirmation to a guest who left the form too early', async () => {
    let answer = () => {}
    const answered = new Promise<void>((resolve) => (answer = resolve))
    server.use(
      http.post(BOOKINGS_PATH, async () => {
        await answered
      }),
      bookingSucceeds(doctorVisit, '2026-12-24T10:30:00+03:00'),
    )
    const { user } = renderInTab('/booking')
    await user.click(await screen.findByRole('link', { name: /Запись к врачу/ }))
    await chooseSlot(user)
    await introduce(user)
    await user.click(submit())

    await user.click(screen.getByRole('button', { name: 'Другое время' }))
    await screen.findByRole('group', { name: 'День' })
    answer()

    expect(await screen.findByRole('heading', { name: 'Вы записаны' })).toBeVisible()
    window.history.back()
    expect(await screen.findByRole('group', { name: 'День' })).toBeVisible()
  })

  it('checks the form on submit and clears the error of a field being edited', async () => {
    // No handler for bookings: a request would end up as a lost answer.
    const { user } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await user.type(name(), '   ')
    await user.type(email(), 'anna@example')

    await user.click(submit())

    expect(name()).toHaveAccessibleDescription('Введите имя: одна строка, не больше 100 символов')
    expect(email()).toHaveAccessibleDescription(
      'Введите email вида name@example.com, не больше 254 символов',
    )
    expect(submit()).toBeEnabled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await user.type(email(), '.com')
    expect(email()).toBeValid()
    expect(name()).toBeInvalid()
  })

  it('shows server errors at their fields', async () => {
    server.use(bookingFindsInvalid([{ field: 'guestEmail', message: 'Ошибка сервера в email' }]))
    const { user } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await introduce(user)

    await user.click(submit())

    await waitFor(() => expect(email()).toHaveAccessibleDescription('Ошибка сервера в email'))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it.each([
    ['a taken slot', bookingFindsSlotTaken(), 'Это время только что заняли. Выберите другое'],
    ['a started slot', bookingFindsSlotStarted(), 'Это время уже прошло, выберите другое'],
    ['an unknown event type', bookingFindsNoEventType(), 'Такого типа встречи нет'],
    [
      'a start outside of slots',
      bookingFindsInvalid([
        { field: 'startsAt', message: 'На это время записаться нельзя, выберите другое' },
      ]),
      'На это время записаться нельзя, выберите другое',
    ],
    ['a server error', bookingFails(), /^Не удалось получить ответ/],
    ['a lost answer', bookingNeverAnswers(), /^Не удалось получить ответ/],
  ])('explains %s above the button and keeps the input', async (_, failure, text) => {
    server.use(failure)
    const { user } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await introduce(user)

    await user.click(submit())

    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    expect(name()).toHaveValue('Анна Иванова')
    expect(email()).toHaveValue('anna@example.com')
    expect(submit()).toBeEnabled()
  })

  it('cannot be submitted twice while the server is answering', async () => {
    let answer = () => {}
    const answered = new Promise<void>((resolve) => (answer = resolve))
    server.use(
      http.post(BOOKINGS_PATH, async () => {
        await answered
        return HttpResponse.error()
      }),
    )
    const { user } = renderInTab('/booking/doctor-visit')
    await chooseSlot(user)
    await introduce(user)

    await user.click(submit())

    expect(submit()).toBeDisabled()
    answer()
    await waitFor(() => expect(submit()).toBeEnabled())
  })
})
