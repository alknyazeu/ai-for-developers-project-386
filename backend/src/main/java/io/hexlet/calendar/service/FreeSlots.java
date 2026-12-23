package io.hexlet.calendar.service;

import io.hexlet.calendar.api.model.DaySlots;
import io.hexlet.calendar.api.model.EventType;
import io.hexlet.calendar.api.model.Slot;
import io.hexlet.calendar.settings.OwnerSettings;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Component;

/** Slots that a guest can book now, for every day of the booking window. */
@Component
public class FreeSlots {

  private static final int BOOKING_WINDOW_DAYS = 14;

  private final OwnerSettings settings;
  private final Clock clock;

  FreeSlots(OwnerSettings settings, Clock clock) {
    this.settings = settings;
    this.clock = clock;
  }

  /** Days without slots are present too, with an empty list. */
  public List<DaySlots> of(EventType eventType) {
    var now = clock.instant();
    var today = now.atZone(settings.timeZone()).toLocalDate();
    return today
        .datesUntil(today.plusDays(BOOKING_WINDOW_DAYS))
        .map(date -> new DaySlots(date, slotsOf(date, eventType.getDurationMinutes(), now)))
        .toList();
  }

  private List<Slot> slotsOf(LocalDate date, int durationMinutes, Instant now) {
    var hours = settings.workingHours();
    var slots = new ArrayList<Slot>();
    if (!hours.days().contains(date.getDayOfWeek())) {
      return slots;
    }
    int lastStart = hours.minutes() - durationMinutes;
    for (int minute = 0; minute <= lastStart; minute += SlotGrid.STEP_MINUTES) {
      // Counted in local time: 09:00 stays 09:00 after the clocks change.
      var startsAt =
          date.atTime(hours.start().plusMinutes(minute))
              .atZone(settings.timeZone())
              .toOffsetDateTime();
      if (startsAt.toInstant().isAfter(now)) {
        slots.add(new Slot(startsAt, startsAt.plusMinutes(durationMinutes)));
      }
    }
    return slots;
  }
}
