import { useParams } from 'react-router'
import CatalogStep from '../booking/CatalogStep'
import SlotStep from '../booking/SlotStep'

/** One page with two addresses: `/booking` and `/booking/:eventTypeId`. */
export default function BookingPage() {
  const { eventTypeId } = useParams()

  if (eventTypeId === undefined) return <CatalogStep />
  return <SlotStep key={eventTypeId} eventTypeId={eventTypeId} />
}
