import { Anchor, Stack, Title } from '@mantine/core'
import { useCallback } from 'react'
import { Link } from 'react-router'
import { eventTypesSlots } from '../api/generated'
import { isEventTypeId } from '../eventTypes/eventTypeFields'
import LoadedContent from '../loading/LoadedContent'
import { useLoaded } from '../loading/useLoaded'
import SlotPicker from './SlotPicker'

export default function SlotStep({ eventTypeId }: { eventTypeId: string }) {
  return (
    <Stack maw={640} mx="auto">
      <Anchor component={Link} to="/booking" style={{ alignSelf: 'flex-start' }}>
        ← Все типы встреч
      </Anchor>
      {/* The web server rejects some malformed ids, such as a/b, before the API can answer. */}
      {isEventTypeId(eventTypeId) ? <Slots eventTypeId={eventTypeId} /> : <EventTypeNotFound />}
    </Stack>
  )
}

function Slots({ eventTypeId }: { eventTypeId: string }) {
  const read = useCallback(() => eventTypesSlots({ path: { eventTypeId } }), [eventTypeId])
  const { loaded, reload } = useLoaded(read)

  if (loaded.status === 'failed' && loaded.error?.code === 'event-type-not-found') {
    return <EventTypeNotFound />
  }
  return (
    <LoadedContent loaded={loaded} onRetry={reload}>
      {(slots) => <SlotPicker {...slots} />}
    </LoadedContent>
  )
}

const EventTypeNotFound = () => <Title order={1}>Такого типа встречи нет</Title>
