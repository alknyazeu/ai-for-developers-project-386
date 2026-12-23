// PROTOTYPE, не для main: три варианта Страницы записи на /booking и /booking/:eventTypeId,
// переключаются через ?variant=A|B|C. Вопрос: как Гость проходит путь от каталога до подтверждения (#13).
import { Anchor, Box, Stack, Title } from '@mantine/core'
import { useParams, useSearchParams } from 'react-router'
import { eventTypes } from './booking-prototype/data'
import { KeepLink } from './booking-prototype/parts'
import { PrototypeSwitcher } from './booking-prototype/PrototypeSwitcher'
import { CatalogA, VariantA } from './booking-prototype/VariantA'
import { CatalogB, VariantB } from './booking-prototype/VariantB'
import { CatalogC, VariantC } from './booking-prototype/VariantC'

const variants = {
  A: [CatalogA, VariantA],
  B: [CatalogB, VariantB],
  C: [CatalogC, VariantC],
} as const

export default function BookingPage() {
  const { eventTypeId } = useParams()
  const [params] = useSearchParams()
  const requested = params.get('variant') ?? 'A'
  const key = (requested in variants ? requested : 'A') as keyof typeof variants
  const [Catalog, Variant] = variants[key]
  const type = eventTypes.find((t) => t.id === eventTypeId)

  return (
    <Box pb={80}>
      {!eventTypeId && <Catalog />}
      {eventTypeId && !type && (
        <Stack align="flex-start">
          <Title order={1}>Такого типа встречи нет</Title>
          <Anchor component={KeepLink} to="/booking">
            Все типы встреч
          </Anchor>
        </Stack>
      )}
      {type && <Variant key={type.id} type={type} />}
      <PrototypeSwitcher current={key} />
    </Box>
  )
}
