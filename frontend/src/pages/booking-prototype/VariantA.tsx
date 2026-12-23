import {
  Alert,
  Anchor,
  Button,
  Card,
  Divider,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core'
import { useLocation, useNavigate } from 'react-router'
import {
  type Booking,
  type EventType,
  dayMonth,
  days,
  eventTypes,
  longDay,
  range,
  slotsFor,
  time,
  weekdayShort,
  zoneLabel,
} from './data'
import { GuestForm, KeepLink } from './parts'
import { useBooking } from './useBooking'

/** A: один вопрос на экран. Тип → день и время → данные → отдельный экран подтверждения. */
export function CatalogA() {
  return (
    <Stack maw={560} mx="auto">
      <Title order={1}>На что записаться?</Title>
      {eventTypes.map((t) => (
        <Card
          key={t.id}
          withBorder
          component={KeepLink}
          to={`/booking/${t.id}`}
          c="inherit"
          td="none"
        >
          <Group justify="space-between" wrap="nowrap">
            <Text fw={600}>{t.title}</Text>
            <Text c="dimmed" style={{ whiteSpace: 'nowrap' }}>
              {t.minutes} мин
            </Text>
          </Group>
          {t.description && (
            <Text size="sm" c="dimmed" lineClamp={2}>
              {t.description}
            </Text>
          )}
        </Card>
      ))}
    </Stack>
  )
}

export function VariantA({ type }: { type: EventType }) {
  const b = useBooking(type)
  const navigate = useNavigate()
  const location = useLocation()
  // Подтверждение лежит в history.state: переживает перезагрузку вкладки без нового запроса к API.
  const booked = (location.state as { booked?: Booking } | null)?.booked

  if (booked) {
    return (
      <Stack maw={560} mx="auto" align="flex-start">
        <Title order={1}>Вы записаны</Title>
        <Stack gap={4}>
          <Text size="xl" fw={600}>
            {longDay(booked.iso)}, {range(booked.start, booked.type.minutes)}
          </Text>
          <Text c="dimmed">{zoneLabel}</Text>
        </Stack>
        <Text>
          {booked.type.title}, {booked.type.minutes} минут
        </Text>
        <Text>
          {booked.name}, {booked.email}
        </Text>
        <Alert w="100%">Письма не будет: сохраните дату и время.</Alert>
        <Anchor component={KeepLink} to="/booking">
          Записаться ещё раз
        </Anchor>
      </Stack>
    )
  }

  if (b.slot !== null) {
    return (
      <Stack maw={420} mx="auto">
        <Anchor component="button" ta="left" onClick={() => b.pickSlot(null)}>
          ← Другое время
        </Anchor>
        <Title order={1}>Ваши данные</Title>
        <Text>
          {type.title}, {longDay(b.day.iso).toLowerCase()}, {range(b.slot, type.minutes)}
          <br />
          <Text span size="sm" c="dimmed">
            {zoneLabel}
          </Text>
        </Text>
        <GuestForm
          b={b}
          onBooked={(booking) =>
            navigate({ search: location.search }, { state: { booked: booking } })
          }
        />
      </Stack>
    )
  }

  const morning = b.slots.filter((s) => s < 720)
  const afternoon = b.slots.filter((s) => s >= 720)
  return (
    <Stack maw={640} mx="auto">
      <Anchor component={KeepLink} to="/booking">
        ← Все типы встреч
      </Anchor>
      <Title order={1}>
        {type.title}, {type.minutes} минут
      </Title>
      {type.description && <Text style={{ whiteSpace: 'pre-line' }}>{type.description}</Text>}
      <SimpleGrid cols={7} spacing={6}>
        {days.map((d) => {
          const empty = slotsFor(d, type.minutes).length === 0
          const active = d.iso === b.day.iso
          return (
            <UnstyledButton
              key={d.iso}
              disabled={empty && !active}
              onClick={() => b.pickDay(d.iso)}
              py="xs"
              ta="center"
              bg={active ? 'blue' : empty ? 'transparent' : 'blue.0'}
              c={active ? 'white' : empty ? 'gray.5' : undefined}
              style={{ borderRadius: 8, cursor: empty ? 'default' : 'pointer' }}
            >
              <Text size="xs">{weekdayShort(d.iso)}</Text>
              <Text size="sm" fw={600}>
                {dayMonth(d.iso).replace('.', '')}
              </Text>
            </UnstyledButton>
          )
        })}
      </SimpleGrid>
      <Divider />
      <Group justify="space-between">
        <Title order={2} size="h3">
          {longDay(b.day.iso)}
        </Title>
        <Text size="sm" c="dimmed">
          {zoneLabel}
        </Text>
      </Group>
      {b.slotMessage && <Alert color="orange">{b.slotMessage}</Alert>}
      {b.slots.length === 0 && <Text>На этот день свободного времени нет</Text>}
      {[['До полудня', morning] as const, ['После полудня', afternoon] as const].map(
        ([label, slots]) =>
          slots.length > 0 && (
            <Stack key={label} gap="xs">
              <Text size="sm" c="dimmed">
                {label}
              </Text>
              <SimpleGrid cols={{ base: 4, sm: 6 }} spacing="xs">
                {slots.map((s) => (
                  <Button key={s} variant="default" px={0} onClick={() => b.pickSlot(s)}>
                    {time(s)}
                  </Button>
                ))}
              </SimpleGrid>
            </Stack>
          ),
      )}
    </Stack>
  )
}
