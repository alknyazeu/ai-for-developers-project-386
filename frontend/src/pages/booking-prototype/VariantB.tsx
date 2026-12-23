import {
  Alert,
  Anchor,
  Box,
  Button,
  Flex,
  Group,
  Paper,
  ScrollArea,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
  UnstyledButton,
} from '@mantine/core'
import { type EventType, days, eventTypes, longDay, range, slotsFor, time, zoneLabel } from './data'
import { GuestForm, KeepLink } from './parts'
import { useBooking } from './useBooking'

/** B: всё на одном экране. Календарь по неделям, столбец времени и форма рядом. */
export function CatalogB() {
  return (
    <Stack>
      <Title order={1}>Запись на звонок</Title>
      <Table verticalSpacing="md">
        <Table.Tbody>
          {eventTypes.map((t) => (
            <Table.Tr key={t.id}>
              <Table.Td>
                <Text fw={600}>{t.title}</Text>
                {t.description && (
                  <Text size="sm" c="dimmed" style={{ whiteSpace: 'pre-line' }}>
                    {t.description}
                  </Text>
                )}
              </Table.Td>
              <Table.Td style={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                {t.minutes} мин
              </Table.Td>
              <Table.Td style={{ verticalAlign: 'top' }} ta="right">
                <Button component={KeepLink} to={`/booking/${t.id}`} size="xs">
                  Выбрать
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  )
}

export function VariantB({ type }: { type: EventType }) {
  const b = useBooking(type)
  const offset = (days[0].date.getUTCDay() + 6) % 7
  return (
    <Stack>
      <Group justify="space-between" align="baseline">
        <Title order={1} size="h2">
          {type.title}, {type.minutes} минут
        </Title>
        <Anchor component={KeepLink} to="/booking">
          Сменить тип
        </Anchor>
      </Group>
      {type.description && (
        <Text size="sm" c="dimmed" style={{ whiteSpace: 'pre-line' }}>
          {type.description}
        </Text>
      )}
      <Flex gap="xl" direction={{ base: 'column', md: 'row' }} align="stretch">
        <Box w={{ base: '100%', md: 300 }}>
          <Text fw={600} mb="xs">
            23 декабря – 5 января
          </Text>
          <SimpleGrid cols={7} spacing={4} verticalSpacing={4}>
            {['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((w) => (
              <Text key={w} size="xs" c="dimmed" ta="center">
                {w}
              </Text>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={i} />
            ))}
            {days.map((d) => {
              const count = slotsFor(d, type.minutes).length
              const active = d.iso === b.day.iso
              return (
                <UnstyledButton
                  key={d.iso}
                  disabled={count === 0 && !active}
                  onClick={() => b.pickDay(d.iso)}
                  h={40}
                  ta="center"
                  fw={count ? 600 : 400}
                  bg={active ? 'dark' : undefined}
                  c={active ? 'white' : count ? undefined : 'gray.4'}
                  td={count ? undefined : 'line-through'}
                  style={{ borderRadius: 20, cursor: count ? 'pointer' : 'default' }}
                >
                  {d.date.getUTCDate()}
                </UnstyledButton>
              )
            })}
          </SimpleGrid>
          <Text size="xs" c="dimmed" mt="sm">
            {zoneLabel}
          </Text>
        </Box>

        <Box w={{ base: '100%', md: 200 }}>
          <Text fw={600} mb="xs">
            {longDay(b.day.iso)}
          </Text>
          {b.slotMessage && (
            <Alert color="orange" mb="xs" p="xs">
              {b.slotMessage}
            </Alert>
          )}
          {b.slots.length === 0 && <Text>На этот день свободного времени нет</Text>}
          <ScrollArea.Autosize mah={380} type="auto" offsetScrollbars>
            <Stack gap={6}>
              {b.slots.map((s) => (
                <Button
                  key={s}
                  color="dark"
                  variant={s === b.slot ? 'filled' : 'default'}
                  onClick={() => b.pickSlot(s)}
                >
                  {time(s)}
                </Button>
              ))}
            </Stack>
          </ScrollArea.Autosize>
        </Box>

        <Paper withBorder p="md" flex={1} style={{ alignSelf: 'flex-start' }} w="100%">
          {b.booked ? (
            <Stack gap="xs" align="flex-start">
              <Title order={2} size="h3">
                Вы записаны
              </Title>
              <Text>{b.booked.type.title}</Text>
              <Text fw={600}>
                {longDay(b.booked.iso)}, {range(b.booked.start, type.minutes)}
              </Text>
              <Text size="sm" c="dimmed">
                {zoneLabel}
              </Text>
              <Text size="sm">
                {b.booked.name}, {b.booked.email}
              </Text>
              <Button variant="default" onClick={b.reset}>
                Записаться ещё раз
              </Button>
            </Stack>
          ) : (
            <Stack>
              <Text fw={600}>
                {b.slot === null
                  ? 'Выберите время'
                  : `${longDay(b.day.iso)}, ${range(b.slot, type.minutes)}`}
              </Text>
              <GuestForm b={b} disabled={b.slot === null} />
            </Stack>
          )}
        </Paper>
      </Flex>
    </Stack>
  )
}
