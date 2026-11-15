export type CategoriaRecurso =
  | "mobiliario"
  | "sonido"
  | "escenario"
  | "vallas"
  | "tecnica"
  | "otro";

export type RecursoInventario = {
  id: string;
  nombre: string;
  categoria: CategoriaRecurso;
  dependencia: string;
  cantidadTotal: number;
  unidad: string;
  observaciones: string;
  activo: boolean;
};

export const INVENTARIO_INICIAL: RecursoInventario[] = [];
