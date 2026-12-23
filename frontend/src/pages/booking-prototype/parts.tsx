import { Alert, Button, Stack, Text, TextInput } from '@mantine/core'
import type { ComponentProps } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { BookingState } from './useBooking'

/** Ссылка, которая не теряет ?variant=. */
export function KeepLink({
  to,
  ...rest
}: Omit<ComponentProps<typeof Link>, 'to'> & { to: string }) {
  const [params] = useSearchParams()
  return <Link {...rest} to={{ pathname: to, search: params.toString() }} />
}

export function GuestForm({
  b,
  disabled,
  onBooked,
}: {
  b: BookingState
  disabled?: boolean
  onBooked?: Parameters<BookingState['submit']>[0]
}) {
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        b.submit(onBooked)
      }}
    >
      <Stack gap="sm">
        <TextInput
          label="Имя"
          autoComplete="name"
          value={b.name}
          error={b.errors.name}
          onChange={(e) => b.setName(e.currentTarget.value)}
        />
        <TextInput
          label="Email"
          type="email"
          autoComplete="email"
          value={b.email}
          error={b.errors.email}
          onChange={(e) => b.setEmail(e.currentTarget.value)}
        />
        {b.sendMessage && <Alert color="red">{b.sendMessage}</Alert>}
        <Text size="sm" c="dimmed">
          Запись нельзя отменить или перенести, проверьте время и email
        </Text>
        <Button type="submit" loading={b.pending} disabled={disabled}>
          Записаться
        </Button>
      </Stack>
    </form>
  )
}
