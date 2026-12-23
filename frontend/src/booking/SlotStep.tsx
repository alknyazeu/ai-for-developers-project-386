import { Alert, Stack } from '@mantine/core'
import { useCallback } from 'react'
import { eventTypesSlots } from '../api/generated'
import { isEventTypeId } from '../eventTypes/eventTypeFields'
import LoadedContent from '../loading/LoadedContent'
import { useLoaded } from '../loading/useLoaded'
import CatalogLink from './CatalogLink'
import EventTypeNotFound from './EventTypeNotFound'
import SlotPicker, { type SlotChoice } from './SlotPicker'

type SlotStepProps = SlotChoice & {
  eventTypeId: string
  /** Why the previously chosen slot could not be booked. */
  conflict?: string
}

/** Reads the slots anew every time it appears. */
export default function SlotStep({ eventTypeId, conflict, ...choice }: SlotStepProps) {
  return (
    <Stack maw={640} mx="auto">
      <CatalogLink />
      {conflict && (
        <Alert role="alert" color="red">
          {conflict}
        </Alert>
      )}
      {/* The web server rejects some malformed ids, such as a/b, before the API can answer. */}
      {isEventTypeId(eventTypeId) ? (
        <Slots eventTypeId={eventTypeId} {...choice} />
      ) : (
        <EventTypeNotFound />
      )}
    </Stack>
  )
}

function Slots({ eventTypeId, ...choice }: SlotChoice & { eventTypeId: string }) {
  const read = useCallback(() => eventTypesSlots({ path: { eventTypeId } }), [eventTypeId])
  const { loaded, reload } = useLoaded(read)

  if (loaded.status === 'failed' && loaded.error?.code === 'event-type-not-found') {
    return <EventTypeNotFound />
  }
  return (
    <LoadedContent loaded={loaded} onRetry={reload}>
      {(slots) => <SlotPicker slots={slots} {...choice} />}
    </LoadedContent>
  )
}
