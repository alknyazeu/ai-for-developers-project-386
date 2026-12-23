import { Alert, Box, Button, Flex, Group, Modal, NavLink, Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import {
  type EventType,
  days,
  eventTypes,
  gridFor,
  longDay,
  range,
  slotsFor,
  time,
  zoneLabel,
} from './data'
import { GuestForm, KeepLink } from './parts'
import { useBooking } from './useBooking'

/** C: повестка на две недели. Каталог всегда слева, видны и занятые начала, форма в окне. */
function Shell({ active, children }: { active?: string; children: React.ReactNode }) {
  return (
    <Flex gap="xl" direction={{ base: 'column', sm: 'row' }}>
      <Box w={{ base: '100%', sm: 220 }} style={{ flexShrink: 0 }}>
        {eventTypes.map((t) => (
          <NavLink
            key={t.id}
            component={KeepLink}
            to={`/booking/${t.id}`}
            active={t.id === active}
            label={t.title}
            description={`${t.minutes} мин`}
          />
        ))}
      </Box>
      <Box flex={1}>{children}</Box>
    </Flex>
  )
}

export function CatalogC() {
  return (
    <Shell>
      <Title order={1} size="h2">
        Запись на звонок
      </Title>
      <Text c="dimmed">Выберите тип встречи, чтобы увидеть свободное время.</Text>
    </Shell>
  )
}

export function VariantC({ type }: { type: EventType }) {
  const b = useBooking(type)
  const [openDays, setOpenDays] = useState<string[]>([b.day.iso])
  return (
    <Shell active={type.id}>
      <Stack>
        <Title order={1} size="h2">
          {type.title}
        </Title>
        {type.description && <Text style={{ whiteSpace: 'pre-line' }}>{type.description}</Text>}
        <Text size="sm" c="dimmed">
          {zoneLabel}. Зачёркнутое время занято.
        </Text>
        {days.map((d) => {
          const free = slotsFor(d, type.minutes).length
          const open = openDays.includes(d.iso)
          const message = d.iso === b.day.iso ? b.slotMessage : null
          return (
            <Box
              key={d.iso}
              pb="xs"
              style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}
            >
              <Group justify="space-between">
                <Text fw={free ? 600 : 400} c={free ? undefined : 'dimmed'}>
                  {longDay(d.iso)}
                </Text>
                {free > 0 ? (
                  <Button
                    variant="subtle"
                    size="compact-sm"
                    onClick={() =>
                      setOpenDays(open ? openDays.filter((x) => x !== d.iso) : [...openDays, d.iso])
                    }
                  >
                    {open ? 'Свернуть' : `Свободно: ${free}`}
                  </Button>
                ) : (
                  <Text size="sm" c="dimmed">
                    {message ? 'На этот день свободного времени нет' : 'Нет времени'}
                  </Text>
                )}
              </Group>
              {message && (
                <Alert color="orange" my="xs">
                  {message}
                </Alert>
              )}
              {open && free > 0 && (
                <Group gap={6} mt="xs">
                  {gridFor(d, type.minutes).map((s) => (
                    <Button
                      key={s.start}
                      size="compact-md"
                      variant="light"
                      disabled={!s.free}
                      td={s.free ? undefined : 'line-through'}
                      onClick={() => b.pickSlot(s.start, d.iso)}
                    >
                      {time(s.start)}
                    </Button>
                  ))}
                </Group>
              )}
            </Box>
          )
        })}
      </Stack>
      <Modal
        opened={b.slot !== null}
        onClose={b.reset}
        title={b.booked ? 'Вы записаны' : 'Подтвердите запись'}
      >
        {b.slot !== null && (
          <Stack>
            <Box>
              <Text>{type.title}</Text>
              <Text fw={600}>
                {longDay(b.day.iso)}, {range(b.slot, type.minutes)}
              </Text>
              <Text size="sm" c="dimmed">
                {zoneLabel}
              </Text>
            </Box>
            {b.booked ? (
              <>
                <Text size="sm">
                  {b.booked.name}, {b.booked.email}
                </Text>
                <Button onClick={b.reset}>Готово</Button>
              </>
            ) : (
              <GuestForm b={b} />
            )}
          </Stack>
        )}
      </Modal>
    </Shell>
  )
}
