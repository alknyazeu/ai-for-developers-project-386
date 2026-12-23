import { useLocation, useNavigate } from 'react-router'
import type { Booking, EventType, Slot } from '../api/generated'

export type ChosenSlot = Slot & { eventType: EventType; timeZone: string }

/**
 * The steps after choosing a slot have no address of their own. They live in the history state of
 * the tab: it survives a reload, but another tab or device cannot open them.
 */
type StepState = { chosenSlot: ChosenSlot } | { booking: Booking } | null

export function useBookingSteps() {
  const state = useLocation().state as StepState
  const navigate = useNavigate()

  return {
    chosenSlot: state && 'chosenSlot' in state ? state.chosenSlot : undefined,
    booking: state && 'booking' in state ? state.booking : undefined,

    toGuestDetails: (chosenSlot: ChosenSlot) =>
      void navigate('.', { state: { chosenSlot } satisfies StepState }),

    /** The same as "Back" in the browser: the form is always opened from the slots. */
    backToSlots: () => void navigate(-1),

    /**
     * Takes the place of the form, so that "Back" does not lead to it. If the guest left the form
     * before the answer came, there is nothing to replace, but the confirmation is still shown: it
     * is the only trace of the booking.
     */
    toConfirmation: (booking: Booking, leftForm: boolean) =>
      void navigate(`/booking/${booking.eventType.id}`, {
        state: { booking } satisfies StepState,
        replace: !leftForm,
      }),
  }
}
