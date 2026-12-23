package io.hexlet.calendar.controller;

import io.hexlet.calendar.api.EventTypesApi;
import io.hexlet.calendar.api.model.EventType;
import io.hexlet.calendar.service.EventTypeCatalog;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.InitBinder;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class EventTypesController implements EventTypesApi {

  private final EventTypeCatalog catalog;
  private final EventTypeRules rules;

  EventTypesController(EventTypeCatalog catalog, EventTypeRules rules) {
    this.catalog = catalog;
    this.rules = rules;
  }

  @InitBinder("eventType")
  void addRules(WebDataBinder binder) {
    binder.addValidators(rules);
  }

  @Override
  public ResponseEntity<List<EventType>> eventTypesList() {
    return ResponseEntity.ok(catalog.list());
  }

  @Override
  public ResponseEntity<EventType> eventTypesCreate(EventType eventType) {
    catalog.add(eventType);
    return ResponseEntity.status(HttpStatus.CREATED).body(eventType);
  }
}
