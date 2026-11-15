import type {
  HitoLogisticoAnual,
} from "@/types/planificacion-anual";

const DIA_MS =
  24 * 60 * 60 * 1000;

export function fechaLocal(
  fecha: string
) {
  return new Date(
    `${fecha}T12:00:00`
  );
}

export function inicioPreparacion(
  evento: HitoLogisticoAnual
) {
  const fecha =
    fechaLocal(evento.fecha);

  fecha.setDate(
    fecha.getDate() -
      evento.anticipacionDias
  );

  return fecha;
}

export function preparacionesDeSemana(
  eventos: HitoLogisticoAnual[],
  inicioSemana: Date,
  finSemana: Date
) {
  return eventos
    .filter(
      (evento) =>
        evento.nivel === "alto" ||
        evento.nivel === "critico"
    )
    .filter((evento) => {
      const fechaEvento =
        fechaLocal(evento.fecha);

      const inicio =
        inicioPreparacion(evento);

      return (
        inicio <= finSemana &&
        fechaEvento >= inicioSemana
      );
    })
    .sort((a, b) =>
      a.fecha.localeCompare(
        b.fecha
      )
    );
}

export function diasHastaEvento(
  evento: HitoLogisticoAnual,
  referencia: Date
) {
  const fechaEvento =
    fechaLocal(evento.fecha);

  return Math.ceil(
    (
      fechaEvento.getTime() -
      referencia.getTime()
    ) / DIA_MS
  );
}

export function fechaPreparacionTexto(
  evento: HitoLogisticoAnual
) {
  return inicioPreparacion(
    evento
  ).toLocaleDateString(
    "es-AR"
  );
}
