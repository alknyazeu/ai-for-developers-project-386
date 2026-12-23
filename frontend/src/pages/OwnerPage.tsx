import { Stack, Title } from '@mantine/core'
import EventTypeForm from '../eventTypes/EventTypeForm'
import EventTypeCatalog from '../eventTypes/EventTypeCatalog'
import { useEventTypeCatalog } from '../eventTypes/useEventTypeCatalog'
import LoadedContent from '../loading/LoadedContent'

export default function OwnerPage() {
  const { loaded, reload } = useEventTypeCatalog()

  return (
    <Stack gap="xl">
      <Title order={1}>Страница владельца</Title>
      <Stack component="section">
        <Title order={2}>Каталог типов встреч</Title>
        <LoadedContent loaded={loaded} onRetry={reload}>
          {(eventTypes) => (
            <EventTypeCatalog
              eventTypes={eventTypes}
              emptyText="Типов встреч пока нет. Создайте первый"
              audience="owner"
            />
          )}
        </LoadedContent>
      </Stack>
      <Stack component="section">
        <Title order={2}>Новый тип встречи</Title>
        <EventTypeForm onCatalogOutdated={reload} />
      </Stack>
    </Stack>
  )
}
