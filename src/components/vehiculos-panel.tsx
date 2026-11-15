"use client";

import { useEffect, useState } from "react";
import {
  Car,
  Plus,
  Save,
  Wrench,
} from "lucide-react";

import {
  VEHICULOS_INICIALES,
  type EstadoVehiculo,
  type VehiculoLogistica,
} from "@/types/vehiculos";

const STORAGE_KEY =
  "gi-logistica-vehiculos";

function textoEstado(
  estado: EstadoVehiculo
) {
  if (estado === "mantenimiento") {
    return "Mantenimiento";
  }

  if (estado === "fuera_servicio") {
    return "Fuera de servicio";
  }

  return "Disponible";
}

export function VehiculosPanel() {
  const [vehiculos, setVehiculos] =
    useState<VehiculoLogistica[]>([]);

  const [guardado, setGuardado] =
    useState(false);

  useEffect(() => {
    const datos =
      localStorage.getItem(STORAGE_KEY);

    setVehiculos(
      datos
        ? JSON.parse(datos)
        : VEHICULOS_INICIALES
    );
  }, []);

  function modificar(
    id: string,
    cambios: Partial<VehiculoLogistica>
  ) {
    setGuardado(false);

    setVehiculos((actuales) =>
      actuales.map((item) =>
        item.id === id
          ? { ...item, ...cambios }
          : item
      )
    );
  }

  function agregar() {
    setGuardado(false);

    setVehiculos((actuales) => [
      ...actuales,
      {
        id: crypto.randomUUID(),
        nombre: "Nuevo vehículo",
        patente: "",
        estado: "disponible",
        observaciones: "",
        activo: true,
      },
    ]);
  }

  function guardar() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(vehiculos)
    );

    setGuardado(true);
  }

  return (
    <>
      <div className="spaces-toolbar">
        <button
          type="button"
          className="button secondary"
          onClick={agregar}
        >
          <Plus size={18} />
          Agregar vehículo
        </button>

        <button
          type="button"
          className="button primary"
          onClick={guardar}
        >
          <Save size={18} />
          Guardar cambios
        </button>
      </div>

      {guardado ? (
        <div className="save-confirmation">
          Flota actualizada correctamente.
        </div>
      ) : null}

      {vehiculos.length === 0 ? (
        <section className="empty-state">
          <div className="empty-icon">
            <Car size={31} />
          </div>

          <strong>
            Todavía no hay vehículos cargados
          </strong>

          <p>
            Agregá solamente los vehículos que
            utiliza Logística de Cultura.
          </p>

          <button
            type="button"
            className="button primary"
            onClick={agregar}
          >
            <Plus size={18} />
            Agregar primer vehículo
          </button>
        </section>
      ) : (
        <section className="vehicles-list">
          {vehiculos.map((vehiculo) => (
            <article
              key={vehiculo.id}
              className="vehicle-card"
            >
              <div className="vehicle-head">
                <div className="vehicle-icon">
                  {vehiculo.estado ===
                  "mantenimiento" ? (
                    <Wrench size={22} />
                  ) : (
                    <Car size={22} />
                  )}
                </div>

                <div className="vehicle-name">
                  <input
                    value={vehiculo.nombre}
                    onChange={(e) =>
                      modificar(
                        vehiculo.id,
                        {
                          nombre:
                            e.target.value,
                        }
                      )
                    }
                  />

                  <span
                    className={`vehicle-status ${vehiculo.estado}`}
                  >
                    {textoEstado(
                      vehiculo.estado
                    )}
                  </span>
                </div>
              </div>

              <div className="vehicle-fields">
                <label>
                  <span>Patente</span>
                  <input
                    value={vehiculo.patente}
                    placeholder="Ej. AB123CD"
                    onChange={(e) =>
                      modificar(
                        vehiculo.id,
                        {
                          patente:
                            e.target.value,
                        }
                      )
                    }
                  />
                </label>

                <label>
                  <span>Estado</span>

                  <select
                    value={vehiculo.estado}
                    onChange={(e) =>
                      modificar(
                        vehiculo.id,
                        {
                          estado:
                            e.target
                              .value as EstadoVehiculo,
                        }
                      )
                    }
                  >
                    <option value="disponible">
                      Disponible
                    </option>

                    <option value="mantenimiento">
                      Mantenimiento
                    </option>

                    <option value="fuera_servicio">
                      Fuera de servicio
                    </option>
                  </select>
                </label>
              </div>

              <label className="vehicle-notes">
                <span>Observaciones</span>

                <textarea
                  value={
                    vehiculo.observaciones
                  }
                  placeholder="Ej. falla puerta lateral, turno de taller..."
                  onChange={(e) =>
                    modificar(
                      vehiculo.id,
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
                  checked={vehiculo.activo}
                  onChange={(e) =>
                    modificar(
                      vehiculo.id,
                      {
                        activo:
                          e.target.checked,
                      }
                    )
                  }
                />

                <span>
                  Vehículo activo en la flota
                </span>
              </label>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
