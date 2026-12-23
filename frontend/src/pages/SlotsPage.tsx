import { Anchor, Stack, Title } from '@mantine/core'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { eventTypesSlots } from '../api/generated'
import LoadedContent from '../loading/LoadedContent'
import { useLoaded } from '../loading/useLoaded'
import SlotPicker from '../slots/SlotPicker'

/** The booking page of one event type. */
export default function SlotsPage() {
  const { eventTypeId = '' } = useParams()

  return (
    <Stack maw={640} mx="auto">
      <Anchor component={Link} to="/booking" style={{ alignSelf: 'flex-start' }}>
        ← Все типы встреч
      </Anchor>
      <Slots key={eventTypeId} eventTypeId={eventTypeId} />
    </Stack>
  )
}

function Slots({ eventTypeId }: { eventTypeId: string }) {
  const read = useCallback(() => eventTypesSlots({ path: { eventTypeId } }), [eventTypeId])
  const { loaded, reload } = useLoaded(read)

  if (loaded.status === 'failed' && loaded.error?.code === 'event-type-not-found') {
    return <Title order={1}>{loaded.error.detail}</Title>
  }
  return (
    <LoadedContent loaded={loaded} onRetry={reload}>
      {(slots) => <SlotPicker {...slots} />}
    </LoadedContent>
  )
}
