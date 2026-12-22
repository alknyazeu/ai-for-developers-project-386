import { Badge, Container, Group, Text, Title } from '@mantine/core'
import { useEffect, useState } from 'react'
import { systemPing } from './api/generated'

type ApiStatus = 'loading' | 'ok' | 'error'

const statusColor: Record<ApiStatus, string> = {
  loading: 'gray',
  ok: 'green',
  error: 'red',
}

export default function App() {
  const [status, setStatus] = useState<ApiStatus>('loading')

  useEffect(() => {
    systemPing()
      .then(({ data }) => setStatus(data?.status === 'ok' ? 'ok' : 'error'))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <Container size="sm" py="xl">
      <Title order={1}>Календарь звонков</Title>
      <Group mt="md" gap="xs">
        <Text>Статус API:</Text>
        <Badge color={statusColor[status]}>{status}</Badge>
      </Group>
    </Container>
  )
}
