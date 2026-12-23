package io.hexlet.calendar.controller;

import io.hexlet.calendar.api.model.EventTypeIdTakenProblem;
import io.hexlet.calendar.api.model.FieldError;
import io.hexlet.calendar.api.model.ValidationProblem;
import io.hexlet.calendar.service.EventTypeIdTakenException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Turns every error into {@code application/problem+json}. Errors from the contract carry a {@code
 * code}; the rest (404, 405, 500 and so on) are plain problem details without one.
 */
@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {

  private static final Logger LOG = LoggerFactory.getLogger(ApiErrors.class);

  private final MessageSource messages;

  ApiErrors(MessageSource messages) {
    this.messages = messages;
  }

  @ExceptionHandler
  ResponseEntity<Object> handleIdTaken(EventTypeIdTakenException exception) {
    var status = HttpStatus.CONFLICT;
    return problem(
        status,
        new EventTypeIdTakenProblem(
            status.getReasonPhrase(),
            status.value(),
            "Тип встречи с таким id уже есть",
            EventTypeIdTakenProblem.CodeEnum.EVENT_TYPE_ID_TAKEN));
  }

  @ExceptionHandler
  ResponseEntity<Object> handleUnexpected(Exception exception) {
    LOG.error("Unexpected error", exception);
    var status = HttpStatus.INTERNAL_SERVER_ERROR;
    return problem(status, ProblemDetail.forStatus(status));
  }

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException exception,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {
    // Several constraints may fail on one field; its message is the same for all of them.
    Map<String, FieldError> errors = new LinkedHashMap<>();
    for (var error : exception.getBindingResult().getFieldErrors()) {
      errors.putIfAbsent(
          error.getField(),
          new FieldError(error.getField(), messages.getMessage(error, request.getLocale())));
    }
    return validationProblem(List.copyOf(errors.values()));
  }

  @Override
  protected ResponseEntity<Object> handleHttpMessageNotReadable(
      HttpMessageNotReadableException exception,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {
    return validationProblem(List.of());
  }

  private static ResponseEntity<Object> validationProblem(List<FieldError> errors) {
    var status = HttpStatus.BAD_REQUEST;
    return problem(
        status,
        new ValidationProblem(
            status.getReasonPhrase(),
            status.value(),
            "Проверьте введённые данные",
            ValidationProblem.CodeEnum.VALIDATION_FAILED,
            errors));
  }

  private static ResponseEntity<Object> problem(HttpStatus status, @Nullable Object body) {
    return ResponseEntity.status(status).contentType(MediaType.APPLICATION_PROBLEM_JSON).body(body);
  }
}
