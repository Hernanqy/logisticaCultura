export type EstadoPrestamo =
  | "solicitado"
  | "autorizado"
  | "retirado"
  | "devuelto";

export type PrestamoDependencia = {
  id: string;
  createdAt: string;

  recursoId?: string;

  elemento: string;
  cantidad: number;

  dependenciaPrestadora: string;
  dependenciaSolicitante: string;

  actividad: string;

  fechaRetiro: string;
  horaRetiro: string;

  fechaDevolucion: string;
  horaDevolucion: string;

  responsableEntrega: string;
  responsableRecepcion: string;
  contacto: string;

  autoriza: string;

  requiereLogistica: boolean;

  observaciones: string;

  estado: EstadoPrestamo;

  autorizadoAt?: string;
  retiradoAt?: string;
  devueltoAt?: string;
};
