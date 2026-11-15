"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  Package,
  Plus,
  Save,
  Warehouse,
} from "lucide-react";

import {
  INVENTARIO_INICIAL,
  type CategoriaRecurso,
  type RecursoInventario,
} from "@/types/inventario";

import type {
  PrestamoDependencia,
} from "@/types/prestamos";

const INVENTORY_KEY =
  "gi-logistica-inventario";

const LOANS_KEY =
  "gi-logistica-prestamos";

function textoCategoria(
  categoria: CategoriaRecurso
) {
  if (categoria === "mobiliario") return "Mobiliario";
  if (categoria === "sonido") return "Sonido";
  if (categoria === "escenario") return "Escenario / tarima";
  if (categoria === "vallas") return "Vallas";
  if (categoria === "tecnica") return "Técnica";
  return "Otro";
}

export function InventarioPanel() {
  const [recursos, setRecursos] =
    useState<RecursoInventario[]>([]);

  const [prestamos, setPrestamos] =
    useState<PrestamoDependencia[]>([]);

  const [guardado, setGuardado] =
    useState(false);

  useEffect(() => {
    const datos =
      localStorage.getItem(INVENTORY_KEY);

    setRecursos(
      datos
        ? JSON.parse(datos)
        : INVENTARIO_INICIAL
    );

    const datosPrestamos =
      localStorage.getItem(LOANS_KEY);

    setPrestamos(
      datosPrestamos
        ? JSON.parse(datosPrestamos)
        : []
    );
  }, []);

  function comprometidos(
    recursoId: string
  ) {
    return prestamos
      .filter(
        (prestamo) =>
          prestamo.recursoId === recursoId &&
          (
            prestamo.estado === "autorizado" ||
            prestamo.estado === "retirado"
          )
      )
      .reduce(
        (total, prestamo) =>
          total + prestamo.cantidad,
        0
      );
  }

  function disponibles(
    recurso: RecursoInventario
  ) {
    return Math.max(
      0,
      recurso.cantidadTotal -
        comprometidos(recurso.id)
    );
  }

  const totales = useMemo(() => {
    const total = recursos.reduce(
      (suma, recurso) =>
        suma + recurso.cantidadTotal,
      0
    );

    const comprometido = recursos.reduce(
      (suma, recurso) =>
        suma + comprometidos(recurso.id),
      0
    );

    return {
      recursos: recursos.length,
      total,
      comprometido,
    };
  }, [recursos, prestamos]);

  function modificar(
    id: string,
    cambios: Partial<RecursoInventario>
  ) {
    setGuardado(false);

    setRecursos((actuales) =>
      actuales.map((recurso) =>
        recurso.id === id
          ? {
              ...recurso,
              ...cambios,
            }
          : recurso
      )
    );
  }

  function agregar() {
    setGuardado(false);

    setRecursos((actuales) => [
      ...actuales,
      {
        id: crypto.randomUUID(),
        nombre: "Nuevo recurso",
        categoria: "mobiliario",
        dependencia: "",
        cantidadTotal: 1,
        unidad: "unidad",
        observaciones: "",
        activo: true,
      },
    ]);
  }

  function guardar() {
    localStorage.setItem(
      INVENTORY_KEY,
      JSON.stringify(recursos)
    );

    setGuardado(true);
  }

  return (
    <>
      <section className="inventory-summary">
        <div>
          <Boxes size={21} />
          <span>Tipos de recursos</span>
          <strong>{totales.recursos}</strong>
        </div>

        <div>
          <Warehouse size={21} />
          <span>Unidades totales</span>
          <strong>{totales.total}</strong>
        </div>

        <div>
          <Package size={21} />
          <span>Comprometidas</span>
          <strong>{totales.comprometido}</strong>
        </div>
      </section>

      <div className="spaces-toolbar">
        <button
          type="button"
          className="button secondary"
          onClick={agregar}
        >
          <Plus size={18} />
          Agregar recurso
        </button>

        <button
          type="button"
          className="button primary"
          onClick={guardar}
        >
          <Save size={18} />
          Guardar inventario
        </button>
      </div>

      {guardado ? (
        <div className="save-confirmation">
          Inventario guardado correctamente.
        </div>
      ) : null}

      {recursos.length === 0 ? (
        <section className="empty-state">
          <div className="empty-icon">
            <Boxes size={31} />
          </div>

          <strong>
            Todavía no hay recursos cargados
          </strong>

          <p>
            Empezá por los elementos que suelen
            trasladarse o prestarse entre dependencias.
          </p>

          <button
            type="button"
            className="button primary"
            onClick={agregar}
          >
            <Plus size={18} />
            Agregar primer recurso
          </button>
        </section>
      ) : (
        <section className="inventory-list">
          {recursos.map((recurso) => {
            const comprometido =
              comprometidos(recurso.id);

            const disponible =
              disponibles(recurso);

            return (
              <article
                key={recurso.id}
                className="inventory-card"
              >
                <div className="inventory-card-head">
                  <div className="inventory-icon">
                    <Boxes size={22} />
                  </div>

                  <input
                    className="inventory-name"
                    value={recurso.nombre}
                    onChange={(e) =>
                      modificar(
                        recurso.id,
                        {
                          nombre:
                            e.target.value,
                        }
                      )
                    }
                  />
                </div>

                <div className="inventory-fields">
                  <label>
                    <span>Categoría</span>

                    <select
                      value={recurso.categoria}
                      onChange={(e) =>
                        modificar(
                          recurso.id,
                          {
                            categoria:
                              e.target
                                .value as CategoriaRecurso,
                          }
                        )
                      }
                    >
                      <option value="mobiliario">
                        Mobiliario
                      </option>

                      <option value="sonido">
                        Sonido
                      </option>

                      <option value="escenario">
                        Escenario / tarima
                      </option>

                      <option value="vallas">
                        Vallas
                      </option>

                      <option value="tecnica">
                        Técnica
                      </option>

                      <option value="otro">
                        Otro
                      </option>
                    </select>
                  </label>

                  <label>
                    <span>Dependencia</span>

                    <input
                      value={recurso.dependencia}
                      placeholder="Ej. Museo Dámaso Arce"
                      onChange={(e) =>
                        modificar(
                          recurso.id,
                          {
                            dependencia:
                              e.target.value,
                          }
                        )
                      }
                    />
                  </label>

                  <label>
                    <span>Cantidad total</span>

                    <input
                      type="number"
                      min="0"
                      value={recurso.cantidadTotal}
                      onChange={(e) =>
                        modificar(
                          recurso.id,
                          {
                            cantidadTotal:
                              Number(
                                e.target.value
                              ),
                          }
                        )
                      }
                    />
                  </label>

                  <label>
                    <span>Unidad</span>

                    <input
                      value={recurso.unidad}
                      placeholder="unidad"
                      onChange={(e) =>
                        modificar(
                          recurso.id,
                          {
                            unidad:
                              e.target.value,
                          }
                        )
                      }
                    />
                  </label>
                </div>

                <section className="inventory-availability">
                  <div>
                    <span>TOTAL</span>
                    <strong>
                      {recurso.cantidadTotal}
                    </strong>
                  </div>

                  <div>
                    <span>COMPROMETIDO</span>
                    <strong>
                      {comprometido}
                    </strong>
                  </div>

                  <div
                    className={
                      disponible === 0
                        ? "no-stock"
                        : ""
                    }
                  >
                    <span>DISPONIBLE</span>
                    <strong>
                      {disponible}
                    </strong>
                  </div>
                </section>

                {recurso.cantidadTotal <
                comprometido ? (
                  <div className="inventory-warning">
                    Hay más unidades comprometidas que
                    las registradas en inventario.
                  </div>
                ) : null}

                <label className="vehicle-notes">
                  <span>Observaciones</span>

                  <textarea
                    value={recurso.observaciones}
                    placeholder="Estado, dimensiones, condiciones de uso..."
                    onChange={(e) =>
                      modificar(
                        recurso.id,
                        {
                          observaciones:
                            e.target.value,
                        }
                      )
                    }
                  />
                </label>

                <label className="space-active-row">
                  <input
                    type="checkbox"
                    checked={recurso.activo}
                    onChange={(e) =>
                      modificar(
                        recurso.id,
                        {
                          activo:
                            e.target.checked,
                        }
                      )
                    }
                  />

                  <span>
                    Recurso disponible para préstamos
                  </span>
                </label>

                <div className="inventory-category">
                  {textoCategoria(
                    recurso.categoria
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
