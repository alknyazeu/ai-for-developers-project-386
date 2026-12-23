import "@typespec/http";

using Http;

@service(#{ title: "Calendar API" })
@route("/api")
namespace CalendarApi;

model Pong {
  status: "ok";
}

@route("/ping")
@tag("system")
interface System {
  @get
  @summary("Проверка доступности сервиса")
  ping(): Pong;
}

@minLength(1)
@maxLength(50)
@pattern("^[a-z0-9]+(-[a-z0-9]+)*$")
scalar EventTypeId extends string;

model EventType {
  id: EventTypeId;

  @minLength(1)
  @maxLength(100)
  @pattern("^[^\\r\\n]+$")
  name: string;

  @maxLength(500)
  description?: string;

  /** Кратна 15: в TypeSpec это не выразить, проверяет сервер. */
  @minValue(15)
  durationMinutes: int32;
}

model Slot {
  startsAt: offsetDateTime;
  endsAt: offsetDateTime;
}

model DaySlots {
  /** День в часовом поясе владельца. */
  date: plainDate;
  slots: Slot[];
}

model EventTypeSlots {
  eventType: EventType;

  /** Часовой пояс владельца, имя IANA. */
  timeZone: string;

  /** Все 14 дней окна записи, включая дни без слотов. */
  @minItems(14)
  @maxItems(14)
  days: DaySlots[];
}

model FieldError {
  field: string;
  message: string;
}

/** Ошибка RFC 9457. Клиент различает ошибки только по `code`. */
model Problem<Status, Code> {
  @header contentType: "application/problem+json";
  @statusCode _: Status;
  title: string;
  status: int32;
  detail: string;
  code: Code;
}

@error
model ValidationProblem {
  ...Problem<400, "validation-failed">;
  errors: FieldError[];
}

@error
model EventTypeIdTakenProblem {
  ...Problem<409, "event-type-id-taken">;
}

@error
model EventTypeNotFoundProblem {
  ...Problem<404, "event-type-not-found">;
}

@route("/event-types")
@tag("event-types")
interface EventTypes {
  @get
  @summary("Каталог типов встреч в порядке создания")
  list(): EventType[];

  @post
  @summary("Создать тип встречи")
  create(@body body: EventType): {
    @statusCode _: 201;
    @body body: EventType;
  } | ValidationProblem | EventTypeIdTakenProblem;

  @route("/{eventTypeId}/slots")
  @get
  @summary("Свободные слоты типа встречи по дням окна записи")
  slots(@path eventTypeId: string): EventTypeSlots | EventTypeNotFoundProblem;
}
