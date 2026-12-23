import { http, HttpResponse } from 'msw'
import type {
  Booking,
  CreateBooking,
  EventType,
  EventTypeNotFoundProblem,
  FieldError,
  SlotUnavailableProblem,
  ValidationProblem,
} from '../api/generated'
import { problem, serverError } from './eventTypes'

export const BOOKINGS_PATH = '/api/bookings'

/** Creates the booking that the guest asks for; `endsAt` is what the server would compute. */
export const bookingSucceeds = (eventType: EventType, endsAt: string, status: 200 | 201 = 201) =>
  http.post(BOOKINGS_PATH, async ({ request }) => {
    const { startsAt, guestName, guestEmail } = (await request.json()) as CreateBooking
    return HttpResponse.json(
      {
        eventType,
        startsAt,
        endsAt,
        timeZone: 'Europe/Minsk',
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
      } satisfies Booking,
      { status },
    )
  })

export const bookingFindsInvalid = (errors: FieldError[]) =>
  http.post(BOOKINGS_PATH, () =>
    problem(400, {
      title: 'Bad Request',
      status: 400,
      detail: 'Проверьте введённые данные',
      code: 'validation-failed',
      errors,
    } satisfies ValidationProblem),
  )

export const bookingFindsSlotTaken = () =>
  http.post(BOOKINGS_PATH, () =>
    problem(409, {
      title: 'Conflict',
      status: 409,
      detail: 'Это время только что заняли. Выберите другое',
      code: 'slot-taken',
    } satisfies SlotUnavailableProblem),
  )

export const bookingFindsSlotStarted = () =>
  http.post(BOOKINGS_PATH, () =>
    problem(409, {
      title: 'Conflict',
      status: 409,
      detail: 'Это время уже прошло, выберите другое',
      code: 'slot-started',
    } satisfies SlotUnavailableProblem),
  )

export const bookingFindsNoEventType = () =>
  http.post(BOOKINGS_PATH, () =>
    problem(404, {
      title: 'Not Found',
      status: 404,
      detail: 'Такого типа встречи нет',
      code: 'event-type-not-found',
    } satisfies EventTypeNotFoundProblem),
  )

export const bookingFails = () => http.post(BOOKINGS_PATH, () => problem(500, serverError))

export const bookingNeverAnswers = () => http.post(BOOKINGS_PATH, () => HttpResponse.error())
