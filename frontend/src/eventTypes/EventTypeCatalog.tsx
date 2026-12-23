import { Card, Group, Stack, Text } from '@mantine/core'
import type { EventType } from '../api/generated'

type EventTypeCatalogProps = {
  eventTypes: EventType[]
  /** Shown when there are no event types. */
  emptyText: string
  /** The owner needs the address to send it to guests. */
  withAddress?: boolean
}

export default function EventTypeCatalog({
  eventTypes,
  emptyText,
  withAddress,
}: EventTypeCatalogProps) {
  if (eventTypes.length === 0) return <Text>{emptyText}</Text>

  return (
    <Stack component="ul" gap="sm" m={0} p={0} style={{ listStyle: 'none' }}>
      {eventTypes.map(({ id, name, description, durationMinutes }) => (
        <Card key={id} component="li" withBorder>
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <Text fw={600} miw={0} style={{ overflowWrap: 'anywhere' }}>
              {name}
            </Text>
            <Text c="dimmed" style={{ whiteSpace: 'nowrap' }}>
              {durationMinutes} мин
            </Text>
          </Group>
          {description && (
            <Text size="sm" c="dimmed" lineClamp={2} style={{ overflowWrap: 'anywhere' }}>
              {description}
            </Text>
          )}
          {withAddress && (
            <Text size="sm" style={{ overflowWrap: 'anywhere' }}>
              /booking/{id}
            </Text>
          )}
        </Card>
      ))}
    </Stack>
  )
}
