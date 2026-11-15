export type EstadoVehiculo =
  | "disponible"
  | "mantenimiento"
  | "fuera_servicio";

export type VehiculoLogistica = {
  id: string;
  nombre: string;
  patente: string;
  estado: EstadoVehiculo;
  observaciones: string;
  activo: boolean;
};

export const VEHICULOS_INICIALES: VehiculoLogistica[] = [];
