export type EstadoSolicitud =
  | "pendiente"
  | "aprobada"
  | "en_ejecucion"
  | "finalizada";

export type TipoMovimiento =
  | "menor"
  | "mediano"
  | "grande";

export type SolicitudLogistica = {
  id: string;
  versionNube?: string;
  createdAt: string;

  solicitante: string;
  prestadora: string;

  detalle: string;
  motivo: string;

  fechaRetiro: string;
  horaRetiro: string;

  fechaDevolucion: string;
  horaDevolucion: string;

  responsableEntrega: string;
  responsableRecepcion: string;
  contacto: string;

  tipoMovimiento: TipoMovimiento;
  urgente: boolean;

  observaciones: string;
  estado: EstadoSolicitud;

  vehiculoId?: string;
  vehiculo?: string;

  personalAsignado?: string;
  observacionesValidacion?: string;
  aprobadoAt?: string;
};
