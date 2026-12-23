import { Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import type { EventTypeSlots } from '../api/generated'
import type { ChosenSlot } from './bookingSteps'
import DayPicker from './DayPicker'
import { timeZoneLabel } from './ownerTime'
import SlotList from './SlotList'

type SlotPickerProps = { slots: EventTypeSlots; onChoose: (slot: ChosenSlot) => void }

/** The event type, the days of the booking window and the free slots of the selected day. */
export default function SlotPicker({ slots, onChoose }: SlotPickerProps) {
  const { eventType, timeZone, days } = slots
  const [selectedDate, setSelectedDate] = useState<string>()
  const day =
    days.find(({ date }) => date === selectedDate) ?? days.find(({ slots }) => slots.length > 0)
  const firstSlot = day?.slots[0]

  return (
    <>
      <Stack gap={4}>
        <Title order={1} style={{ overflowWrap: 'anywhere' }}>
          {eventType.name}
        </Title>
        {/* Durations are multiples of 15, so the plural form is always the same. */}
        <Text c="dimmed">{eventType.durationMinutes} минут</Text>
      </Stack>
      {eventType.description && (
        <Text style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
          {eventType.description}
        </Text>
      )}
      {day ? (
        <>
          <DayPicker days={days} selected={day.date} onSelect={setSelectedDate} />
          {firstSlot && <Text size="sm">{timeZoneLabel(timeZone, firstSlot.startsAt)}</Text>}
          <SlotList
            slots={day.slots}
            onChoose={(slot) => onChoose({ ...slot, eventType, timeZone })}
          />
        </>
      ) : (
        <Text>На ближайшие 14 дней свободного времени нет</Text>
      )}
    </>
  )
}
