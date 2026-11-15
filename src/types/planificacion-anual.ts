export type NivelLogistico =
  | "bajo"
  | "medio"
  | "alto"
  | "critico";

export type HitoLogisticoAnual = {
  id: string;
  createdAt: string;

  nombre: string;
  fecha: string;

  area: string;
  lugar: string;

  nivel: NivelLogistico;

  recursos: string[];

  anticipacionDias: number;

  observaciones: string;
};

export const RECURSOS_LOGISTICOS = [
  "Vehículo",
  "Personal",
  "Escenario / tarima",
  "Sonido",
  "Vallas",
  "Mesas / sillas",
  "Generador",
  "Traslado de materiales",
];
