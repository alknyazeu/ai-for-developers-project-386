import { Stack, Title } from '@mantine/core'
import EventTypeList from '../eventTypes/EventTypeList'
import { useEventTypeCatalog } from '../eventTypes/useEventTypeCatalog'
import LoadedContent from '../loading/LoadedContent'

export default function BookingPage() {
  const { loaded, reload } = useEventTypeCatalog()

  return (
    <Stack maw={560} mx="auto">
      <Title order={1}>Запись на звонок</Title>
      <LoadedContent loaded={loaded} onRetry={reload}>
        {(eventTypes) => (
          <EventTypeList
            eventTypes={eventTypes}
            emptyText="Пока записаться не на что: владелец ещё не добавил типы встреч"
          />
        )}
      </LoadedContent>
    </Stack>
  )
}
