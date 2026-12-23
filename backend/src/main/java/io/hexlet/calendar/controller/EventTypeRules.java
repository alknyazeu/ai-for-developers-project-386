package io.hexlet.calendar.controller;

import io.hexlet.calendar.api.model.EventType;
import org.springframework.stereotype.Component;
import org.springframework.validation.Errors;
import org.springframework.validation.Validator;

/** Event type rules that the API contract cannot express. Runs together with Bean Validation. */
@Component
class EventTypeRules implements Validator {

  private static final int SLOT_GRID_MINUTES = 15;

  @Override
  public boolean supports(Class<?> type) {
    return EventType.class.isAssignableFrom(type);
  }

  @Override
  public void validate(Object target, Errors errors) {
    Integer minutes = ((EventType) target).getDurationMinutes();
    // Missing and too short durations are reported by Bean Validation.
    if (minutes != null && minutes >= SLOT_GRID_MINUTES && minutes % SLOT_GRID_MINUTES != 0) {
      errors.rejectValue("durationMinutes", "MultipleOf");
    }
  }
}
