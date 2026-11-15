import type { SolicitudLogistica } from "@/types/logistica";
import type { VehiculoLogistica } from "@/types/vehiculos";

export type ResultadoVehiculo = {
  estado: "ok" | "conflicto" | "sin_datos";
  mensaje: string;
};

function minutos(hora: string) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

function horariosCercanos(
  fechaA: string,
  horaA: string,
  fechaB: string,
  horaB: string
) {
  if (
    !fechaA ||
    !horaA ||
    !fechaB ||
    !horaB ||
    fechaA !== fechaB
  ) {
    return false;
  }

  return (
    Math.abs(
      minutos(horaA) - minutos(horaB)
    ) < 120
  );
}

export function validarVehiculo({
  vehiculos,
  solicitudes,
  solicitudActualId,
  vehiculoId,
  fechaRetiro,
  horaRetiro,
  fechaDevolucion,
  horaDevolucion,
}: {
  vehiculos: VehiculoLogistica[];
  solicitudes: SolicitudLogistica[];
  solicitudActualId: string;
  vehiculoId: string;
  fechaRetiro: string;
  horaRetiro: string;
  fechaDevolucion: string;
  horaDevolucion: string;
}): ResultadoVehiculo {
  if (!vehiculoId) {
    return {
      estado: "sin_datos",
      mensaje: "No se asignó vehículo.",
    };
  }

  const vehiculo = vehiculos.find(
    (item) => item.id === vehiculoId
  );

  if (!vehiculo) {
    return {
      estado: "sin_datos",
      mensaje: "El vehículo no está registrado.",
    };
  }

  if (vehiculo.estado === "mantenimiento") {
    return {
      estado: "conflicto",
      mensaje: `${vehiculo.nombre} está en mantenimiento.`,
    };
  }

  if (vehiculo.estado === "fuera_servicio") {
    return {
      estado: "conflicto",
      mensaje: `${vehiculo.nombre} está fuera de servicio.`,
    };
  }

  const otras = solicitudes.filter(
    (item) =>
      item.id !== solicitudActualId &&
      item.estado !== "finalizada" &&
      (
        item.vehiculoId === vehiculoId ||
        item.vehiculo === vehiculo.nombre
      )
  );

  const conflicto = otras.find((item) => {
    const eventosActuales = [
      [fechaRetiro, horaRetiro],
      [fechaDevolucion, horaDevolucion],
    ];

    const eventosExistentes = [
      [item.fechaRetiro, item.horaRetiro],
      [
        item.fechaDevolucion,
        item.horaDevolucion,
      ],
    ];

    return eventosActuales.some(
      ([fechaA, horaA]) =>
        eventosExistentes.some(
          ([fechaB, horaB]) =>
            horariosCercanos(
              fechaA,
              horaA,
              fechaB,
              horaB
            )
        )
    );
  });

  if (conflicto) {
    return {
      estado: "conflicto",
      mensaje:
        `${vehiculo.nombre} ya tiene otro movimiento próximo en ese horario.`,
    };
  }

  return {
    estado: "ok",
    mensaje:
      `${vehiculo.nombre} disponible para este movimiento.`,
  };
}
