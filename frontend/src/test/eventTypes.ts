import { http, HttpResponse } from 'msw'
import type {
  EventType,
  EventTypeIdTakenProblem,
  FieldError,
  ValidationProblem,
} from '../api/generated'

const URL = '/api/event-types'

export const doctorVisit: EventType = {
  id: 'doctor-visit',
  name: 'Запись к врачу',
  description: 'Онлайн-консультация',
  durationMinutes: 30,
}

export const call: EventType = { id: 'call', name: 'Звонок', durationMinutes: 45 }

export const catalogReplies = (eventTypes: EventType[]) =>
  http.get(URL, () => HttpResponse.json(eventTypes))

export const catalogFails = () => http.get(URL, () => problem(500, serverError))

/** The catalog and creation work together, as on the real server. */
export function workingCatalog(eventTypes: EventType[] = []) {
  const stored = [...eventTypes]
  return [
    http.get(URL, () => HttpResponse.json(stored)),
    http.post(URL, async ({ request }) => {
      const eventType = (await request.json()) as EventType
      stored.push(eventType)
      return HttpResponse.json(eventType, { status: 201 })
    }),
  ]
}

export const creationNeverAnswers = () => http.post(URL, () => HttpResponse.error())

export const creationFails = () => http.post(URL, () => problem(500, serverError))

export const creationFindsIdTaken = () =>
  http.post(URL, () =>
    problem(409, {
      title: 'Conflict',
      status: 409,
      detail: 'Тип встречи с таким id уже есть',
      code: 'event-type-id-taken',
    } satisfies EventTypeIdTakenProblem),
  )

export const creationFindsInvalid = (errors: FieldError[]) =>
  http.post(URL, () =>
    problem(400, {
      title: 'Bad Request',
      status: 400,
      detail: 'Проверьте введённые данные',
      code: 'validation-failed',
      errors,
    } satisfies ValidationProblem),
  )

const serverError = { title: 'Internal Server Error', status: 500 }

function problem(status: number, body: object) {
  return HttpResponse.json(body, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}
