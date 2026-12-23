import { ActionIcon, Group, NativeSelect, Paper, Text } from '@mantine/core'
import { useEffect } from 'react'
import { useSearchParams } from 'react-router'

const names: Record<string, string> = { A: 'По шагам', B: 'Один экран', C: 'Повестка' }
const keys = Object.keys(names)

/** PROTOTYPE: панель переключения, не часть дизайна. */
export function PrototypeSwitcher({ current }: { current: string }) {
  const [params, setParams] = useSearchParams()
  function set(key: string, value: string) {
    setParams(
      (p) => {
        p.set(key, value)
        return p
      },
      { replace: true },
    )
  }
  const move = (step: number) =>
    set('variant', keys[(keys.indexOf(current) + step + keys.length) % keys.length])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!import.meta.env.DEV) return null
  return (
    <Paper
      bg="yellow.4"
      c="black"
      shadow="xl"
      radius="xl"
      px="md"
      py={6}
      pos="fixed"
      bottom={12}
      left="50%"
      style={{ transform: 'translateX(-50%)', zIndex: 1000, width: 'max-content' }}
    >
      <Group gap="xs" wrap="nowrap">
        <ActionIcon color="dark" variant="subtle" aria-label="Назад" onClick={() => move(-1)}>
          ←
        </ActionIcon>
        <Text size="sm" fw={700}>
          {current} ({names[current]})
        </Text>
        <ActionIcon color="dark" variant="subtle" aria-label="Вперёд" onClick={() => move(1)}>
          →
        </ActionIcon>
        <NativeSelect
          size="xs"
          aria-label="Ответ сервера"
          value={params.get('scenario') ?? 'ok'}
          onChange={(e) => set('scenario', e.currentTarget.value)}
          data={[
            { value: 'ok', label: 'Ответ: успех' },
            { value: 'conflict', label: 'Ответ: время заняли' },
            { value: 'dayfull', label: 'Ответ: заняли весь день' },
            { value: 'past', label: 'Ответ: время прошло' },
            { value: 'noreply', label: 'Ответ не пришёл' },
          ]}
        />
      </Group>
    </Paper>
  )
}
