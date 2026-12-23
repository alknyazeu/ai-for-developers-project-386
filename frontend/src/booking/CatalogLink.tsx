import { Anchor } from '@mantine/core'
import { Link } from 'react-router'

export default function CatalogLink() {
  return (
    <Anchor component={Link} to="/booking" style={{ alignSelf: 'flex-start' }}>
      ← Все типы встреч
    </Anchor>
  )
}
