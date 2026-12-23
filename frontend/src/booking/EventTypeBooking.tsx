import { useState } from 'react'
import { useBookingSteps } from './useBookingSteps'
import ConfirmationStep from './ConfirmationStep'
import GuestStep, { type GuestFields } from './GuestStep'
import { localDate } from './ownerTime'
import SlotStep from './SlotStep'

const NO_GUEST: GuestFields = { guestName: '', guestEmail: '' }

/**
 * Leads from the slots of one event type through the details of the guest to the confirmation.
 *
 * Remembers what must survive the way between the steps. It is kept in memory only, so leaving for
 * the catalog or a reload forgets it: the name and email are personal data.
 */
export default function EventTypeBooking({ eventTypeId }: { eventTypeId: string }) {
  const { chosenSlot, booking, toGuestDetails, backToSlots, toConfirmation } = useBookingSteps()
  const [guest, setGuest] = useState(NO_GUEST)
  // After a reload of a later step the day is known from its slot.
  const [selectedDate, setSelectedDate] = useState(() => {
    const slot = chosenSlot ?? booking
    return slot && localDate(slot.startsAt)
  })
  const [conflict, setConflict] = useState<{ text: string; number: number }>()

  // The conflict is over as soon as a slot is open again, also by "Forward" in the browser.
  const [previousSlot, setPreviousSlot] = useState(chosenSlot)
  if (chosenSlot !== previousSlot) {
    setPreviousSlot(chosenSlot)
    if (chosenSlot) setConflict(undefined)
  }

  if (booking) return <ConfirmationStep booking={booking} />

  if (chosenSlot) {
    return (
      <GuestStep
        slot={chosenSlot}
        guest={guest}
        onGuestChange={setGuest}
        onOtherTime={backToSlots}
        onConflict={(text, leftForm) => {
          setConflict((current) => ({ text, number: (current?.number ?? 0) + 1 }))
          if (!leftForm) backToSlots()
        }}
        onBooked={(created, leftForm) => {
          setGuest(NO_GUEST)
          toConfirmation(created, leftForm)
        }}
      />
    )
  }

  return (
    <SlotStep
      // A conflict that comes when the slots are already open makes them outdated.
      key={conflict?.number}
      eventTypeId={eventTypeId}
      conflict={conflict?.text}
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
      onChoose={(slot) => {
        setSelectedDate(localDate(slot.startsAt))
        toGuestDetails(slot)
      }}
    />
  )
}
