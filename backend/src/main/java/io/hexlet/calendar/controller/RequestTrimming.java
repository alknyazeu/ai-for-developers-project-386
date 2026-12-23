package io.hexlet.calendar.controller;

import io.hexlet.calendar.api.model.EventType;
import java.lang.reflect.Type;
import org.jspecify.annotations.Nullable;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpInputMessage;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.RequestBodyAdviceAdapter;

/**
 * Trims free text in request bodies. Happens before validation, so length limits apply to the
 * trimmed text. Ids are left alone: a space in an id is a format error.
 */
@RestControllerAdvice
class RequestTrimming extends RequestBodyAdviceAdapter {

  @Override
  public boolean supports(
      MethodParameter parameter,
      Type targetType,
      Class<? extends HttpMessageConverter<?>> converterType) {
    return targetType == EventType.class;
  }

  @Override
  public Object afterBodyRead(
      Object body,
      HttpInputMessage inputMessage,
      MethodParameter parameter,
      Type targetType,
      Class<? extends HttpMessageConverter<?>> converterType) {
    if (body instanceof EventType eventType) {
      eventType.setName(strip(eventType.getName()));
      var description = strip(eventType.getDescription());
      eventType.setDescription(description == null || description.isEmpty() ? null : description);
    }
    return body;
  }

  private static @Nullable String strip(@Nullable String text) {
    return text == null ? null : text.strip();
  }
}
