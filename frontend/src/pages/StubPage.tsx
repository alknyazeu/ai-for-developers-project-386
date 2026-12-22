import { Anchor, Stack, Text, Title } from '@mantine/core'
import { Link } from 'react-router'

type StubPageProps = {
  title: string
  description: string
}

export default function StubPage({ title, description }: StubPageProps) {
  return (
    <Stack gap="md" align="flex-start">
      <Title order={1}>{title}</Title>
      <Text c="dimmed">{description}</Text>
      <Anchor component={Link} to="/">
        На главную
      </Anchor>
    </Stack>
  )
}
