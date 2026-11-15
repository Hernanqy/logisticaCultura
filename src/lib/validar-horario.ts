import type {
  DiaSemana,
  EspacioHorario,
} from "@/types/espacios";

export type ResultadoHorario = {
  estado: "ok" | "fuera" | "sin_datos";
  tipo: "ok" | "fuera" | "sin_datos";
  mensaje: string;
  ok: boolean;
  valido: boolean;
};

const DIAS: DiaSemana[] = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
];

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function minutos(hora: string) {
  if (!hora || !hora.includes(":")) {
    return null;
  }

  const [h, m] = hora
    .split(":")
    .map(Number);

  if (
    Number.isNaN(h) ||
    Number.isNaN(m)
  ) {
    return null;
  }

  return h * 60 + m;
}

export function validarHorario(
  ...args: any[]
): ResultadoHorario {
  let espacios: EspacioHorario[] = [];
  let nombreEspacio = "";
  let fecha = "";
  let hora = "";

  if (
    args.length === 1 &&
    typeof args[0] === "object" &&
    !Array.isArray(args[0])
  ) {
    const datos = args[0];

    espacios =
      datos.espacios ?? [];

    nombreEspacio =
      datos.nombreEspacio ??
      datos.espacio ??
      datos.dependencia ??
      datos.prestadora ??
      "";

    fecha =
      datos.fecha ?? "";

    hora =
      datos.hora ?? "";
  } else {
    espacios =
      args[0] ?? [];

    nombreEspacio =
      args[1] ?? "";

    fecha =
      args[2] ?? "";

    hora =
      args[3] ?? "";
  }

  const resultado = (
    estado:
      | "ok"
      | "fuera"
      | "sin_datos",
    mensaje: string
  ): ResultadoHorario => ({
    estado,
    tipo: estado,
    mensaje,
    ok: estado === "ok",
    valido: estado === "ok",
  });

  if (
    !nombreEspacio ||
    !fecha ||
    !hora
  ) {
    return resultado(
      "sin_datos",
      "Faltan datos para validar el horario."
    );
  }

  const espacio =
    espacios.find(
      (item) =>
        normalizar(item.nombre) ===
        normalizar(nombreEspacio)
    );

  if (!espacio) {
    return resultado(
      "sin_datos",
      "El espacio no tiene horarios cargados."
    );
  }

  if (!espacio.activo) {
    return resultado(
      "fuera",
      `${espacio.nombre} está marcado como inactivo.`
    );
  }

  const fechaLocal =
    new Date(
      `${fecha}T12:00:00`
    );

  if (
    Number.isNaN(
      fechaLocal.getTime()
    )
  ) {
    return resultado(
      "sin_datos",
      "La fecha no es válida."
    );
  }

  const dia =
    DIAS[
      fechaLocal.getDay()
    ];

  if (
    !espacio.dias.includes(dia)
  ) {
    return resultado(
      "fuera",
      `${espacio.nombre} no figura operativo ese día.`
    );
  }

  const horaMovimiento =
    minutos(hora);

  const abre =
    minutos(espacio.abre);

  const cierra =
    minutos(espacio.cierra);

  if (
    horaMovimiento === null ||
    abre === null ||
    cierra === null
  ) {
    return resultado(
      "sin_datos",
      "El espacio no tiene un horario completo cargado."
    );
  }

  if (
    horaMovimiento < abre ||
    horaMovimiento > cierra
  ) {
    return resultado(
      "fuera",
      `${espacio.nombre} opera de ${espacio.abre} a ${espacio.cierra}.`
    );
  }

  return resultado(
    "ok",
    `${espacio.nombre}: horario compatible.`
  );
}
