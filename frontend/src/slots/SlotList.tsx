import { Button, Group, Stack, Text } from '@mantine/core'
import { useId } from 'react'
import type { Slot } from '../api/generated'
import { isBeforeNoon, localTime } from './ownerTime'

/** Free slots of one day as buttons with their start time. */
export default function SlotList({ slots }: { slots: Slot[] }) {
  return (
    <>
      <PartOfDay title="До полудня" slots={slots.filter((slot) => isBeforeNoon(slot.startsAt))} />
      <PartOfDay
        title="После полудня"
        slots={slots.filter((slot) => !isBeforeNoon(slot.startsAt))}
      />
    </>
  )
}

function PartOfDay({ title, slots }: { title: string; slots: Slot[] }) {
  const titleId = useId()
  if (slots.length === 0) return null

  return (
    <Stack gap="xs" role="group" aria-labelledby={titleId}>
      <Text id={titleId} size="sm" c="dimmed">
        {title}
      </Text>
      <Group gap="xs">
        {slots.map(({ startsAt }) => (
          <Button key={startsAt} variant="default">
            {localTime(startsAt)}
          </Button>
        ))}
      </Group>
    </Stack>
  )
}
