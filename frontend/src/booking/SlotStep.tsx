import { Anchor, Stack, Title } from '@mantine/core'
import { useCallback } from 'react'
import { Link } from 'react-router'
import { eventTypesSlots } from '../api/generated'
import { isEventTypeId } from '../eventTypes/eventTypeFields'
import LoadedContent from '../loading/LoadedContent'
import { useLoaded } from '../loading/useLoaded'
import type { ChosenSlot } from './bookingSteps'
import SlotPicker from './SlotPicker'

type SlotStepProps = { eventTypeId: string; onChoose: (slot: ChosenSlot) => void }

export default function SlotStep(props: SlotStepProps) {
  return (
    <Stack maw={640} mx="auto">
      <Anchor component={Link} to="/booking" style={{ alignSelf: 'flex-start' }}>
        ← Все типы встреч
      </Anchor>
      {/* The web server rejects some malformed ids, such as a/b, before the API can answer. */}
      {isEventTypeId(props.eventTypeId) ? <Slots {...props} /> : <EventTypeNotFound />}
    </Stack>
  )
}

function Slots({ eventTypeId, onChoose }: SlotStepProps) {
  const read = useCallback(() => eventTypesSlots({ path: { eventTypeId } }), [eventTypeId])
  const { loaded, reload } = useLoaded(read)

  if (loaded.status === 'failed' && loaded.error?.code === 'event-type-not-found') {
    return <EventTypeNotFound />
  }
  return (
    <LoadedContent loaded={loaded} onRetry={reload}>
      {(slots) => <SlotPicker slots={slots} onChoose={onChoose} />}
    </LoadedContent>
  )
}

const EventTypeNotFound = () => <Title order={1}>Такого типа встречи нет</Title>
