import { Alert, Button, NumberInput, Stack, Textarea, TextInput } from '@mantine/core'
import { type SubmitEvent, useState } from 'react'
import { eventTypesCreate } from '../api/generated'
import {
  checkFields,
  DURATION_STEP,
  type EventTypeFieldErrors,
  type EventTypeFields,
  initialFields,
  isField,
} from './eventTypeFields'

type EventTypeFormProps = {
  /** The catalog on the server has changed, or it is unknown whether it has. */
  onCatalogOutdated: () => void
}

type Notice = { kind: 'created' | 'failed'; text: string }

const CREATED: Notice = { kind: 'created', text: 'Тип встречи создан' }
const LOST_ANSWER: Notice = {
  kind: 'failed',
  text: 'Не удалось получить ответ. Проверьте каталог: если типа там нет, нажмите „Создать“ ещё раз',
}

export default function EventTypeForm({ onCatalogOutdated }: EventTypeFormProps) {
  const [fields, setFields] = useState(initialFields)
  const [errors, setErrors] = useState<EventTypeFieldErrors>({})
  const [notice, setNotice] = useState<Notice>()
  const [sending, setSending] = useState(false)

  function edit(change: Partial<EventTypeFields>) {
    setFields((current) => ({ ...current, ...change }))
    setErrors((current) => {
      const rest = { ...current }
      for (const field of Object.keys(change)) if (isField(field)) delete rest[field]
      return rest
    })
    setNotice((current) => (current?.kind === 'created' ? undefined : current))
  }

  async function create() {
    const { data, error } = await eventTypesCreate({
      body: { ...fields, durationMinutes: Number(fields.durationMinutes) },
    })

    if (data) {
      setFields(initialFields)
      setNotice(CREATED)
      onCatalogOutdated()
      return
    }
    switch (error?.code) {
      case 'validation-failed': {
        const known = error.errors.filter(({ field }) => isField(field))
        setErrors(Object.fromEntries(known.map(({ field, message }) => [field, message])))
        if (known.length === 0) setNotice({ kind: 'failed', text: error.detail })
        return
      }
      case 'event-type-id-taken':
        setErrors({ id: error.detail })
        onCatalogOutdated()
        return
      default:
        // No answer or a server error: either way it is unknown whether the event type is saved.
        setNotice(LOST_ANSWER)
        onCatalogOutdated()
    }
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    setNotice(undefined)
    const found = checkFields(fields)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSending(true)
    await create()
    setSending(false)
  }

  return (
    <form noValidate onSubmit={submit}>
      <Stack maw={480}>
        <TextInput
          label="id"
          description="Например, doctor-visit: адрес для гостей будет /booking/doctor-visit"
          required
          autoCapitalize="none"
          spellCheck={false}
          value={fields.id}
          error={errors.id}
          onChange={(event) => edit({ id: event.currentTarget.value })}
        />
        <TextInput
          label="Название"
          required
          value={fields.name}
          error={errors.name}
          onChange={(event) => edit({ name: event.currentTarget.value })}
        />
        <Textarea
          label="Описание"
          autosize
          minRows={2}
          value={fields.description}
          error={errors.description}
          onChange={(event) => edit({ description: event.currentTarget.value })}
        />
        <NumberInput
          label="Длительность, минут"
          required
          step={DURATION_STEP}
          min={DURATION_STEP}
          // Never correct the typed value: the owner must see what is wrong with it.
          clampBehavior="none"
          allowDecimal={false}
          value={fields.durationMinutes}
          error={errors.durationMinutes}
          onChange={(durationMinutes) => edit({ durationMinutes })}
        />
        {notice && (
          <Alert
            role={notice.kind === 'created' ? 'status' : 'alert'}
            color={notice.kind === 'created' ? 'green' : 'red'}
          >
            {notice.text}
          </Alert>
        )}
        <Button type="submit" loading={sending} style={{ alignSelf: 'flex-start' }}>
          Создать
        </Button>
      </Stack>
    </form>
  )
}
