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
