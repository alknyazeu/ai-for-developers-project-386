import { useParams } from 'react-router'
import { useBookingSteps } from '../booking/bookingSteps'
import CatalogStep from '../booking/CatalogStep'
import ConfirmationStep from '../booking/ConfirmationStep'
import GuestStep from '../booking/GuestStep'
import SlotStep from '../booking/SlotStep'

/**
 * One page with two addresses: `/booking` shows the catalog, `/booking/:eventTypeId` leads from the
 * slots of the event type through the details of the guest to the confirmation.
 */
export default function BookingPage() {
  const { eventTypeId } = useParams()
  const steps = useBookingSteps()

  if (eventTypeId === undefined) return <CatalogStep />
  if (steps.booking) return <ConfirmationStep booking={steps.booking} />
  if (steps.chosenSlot) {
    return (
      <GuestStep
        slot={steps.chosenSlot}
        onOtherTime={steps.backToSlots}
        onBooked={steps.toConfirmation}
      />
    )
  }
  return <SlotStep key={eventTypeId} eventTypeId={eventTypeId} onChoose={steps.toGuestDetails} />
}
