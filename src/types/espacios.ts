export type DiaSemana =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

export type EspacioHorario = {
  id: string;
  nombre: string;
  dias: DiaSemana[];
  abre: string;
  cierra: string;
  activo: boolean;
};

export const DIAS: {
  id: DiaSemana;
  corto: string;
}[] = [
  { id: "lunes", corto: "L" },
  { id: "martes", corto: "M" },
  { id: "miercoles", corto: "X" },
  { id: "jueves", corto: "J" },
  { id: "viernes", corto: "V" },
  { id: "sabado", corto: "S" },
  { id: "domingo", corto: "D" },
];

export const ESPACIOS_INICIALES: EspacioHorario[] = [
  {
    id: "damaso-arce",
    nombre: "Museo Dámaso Arce",
    dias: [],
    abre: "",
    cierra: "",
    activo: true,
  },
  {
    id: "cc-sierras-bayas",
    nombre: "Centro Cultural Sierras Bayas",
    dias: [],
    abre: "",
    cierra: "",
    activo: true,
  },
  {
    id: "teatro-municipal",
    nombre: "Teatro Municipal",
    dias: [],
    abre: "",
    cierra: "",
    activo: true,
  },
  {
    id: "cc-san-jose",
    nombre: "Centro Cultural San José",
    dias: [],
    abre: "",
    cierra: "",
    activo: true,
  },
  {
    id: "casa-bicentenario",
    nombre: "Casa del Bicentenario",
    dias: [],
    abre: "",
    cierra: "",
    activo: true,
  },
  {
    id: "museo-emiliozzi",
    nombre: "Museo Hermanos Emiliozzi",
    dias: [],
    abre: "",
    cierra: "",
    activo: true,
  },
];
