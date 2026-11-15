"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Clock3,
  Plus,
  Save,
} from "lucide-react";

import {
  DIAS,
  ESPACIOS_INICIALES,
  type DiaSemana,
  type EspacioHorario,
} from "@/types/espacios";

const STORAGE_KEY =
  "gi-logistica-espacios";

export function EspaciosHorariosPanel() {
  const [espacios, setEspacios] =
    useState<EspacioHorario[]>([]);

  const [guardado, setGuardado] =
    useState(false);

  useEffect(() => {
    const datos =
      localStorage.getItem(STORAGE_KEY);

    setEspacios(
      datos
        ? JSON.parse(datos)
        : ESPACIOS_INICIALES
    );
  }, []);

  function modificar(
    id: string,
    cambios: Partial<EspacioHorario>
  ) {
    setGuardado(false);

    setEspacios((actuales) =>
      actuales.map((item) =>
        item.id === id
          ? { ...item, ...cambios }
          : item
      )
    );
  }

  function cambiarDia(
    espacio: EspacioHorario,
    dia: DiaSemana
  ) {
    const existe =
      espacio.dias.includes(dia);

    modificar(espacio.id, {
      dias: existe
        ? espacio.dias.filter(
            (item) => item !== dia
          )
        : [...espacio.dias, dia],
    });
  }

  function agregar() {
    setGuardado(false);

    setEspacios((actuales) => [
      ...actuales,
      {
        id: crypto.randomUUID(),
        nombre: "Nuevo espacio",
        dias: [],
        abre: "",
        cierra: "",
        activo: true,
      },
    ]);
  }

  function guardar() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(espacios)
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
          Agregar espacio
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
          Cambios guardados correctamente.
        </div>
      ) : null}

      <section className="spaces-list">
        {espacios.map((espacio) => (
          <article
            className="space-schedule-card"
            key={espacio.id}
          >
            <div className="space-schedule-head">
              <div className="space-schedule-icon">
                <Building2 size={22} />
              </div>

              <input
                value={espacio.nombre}
                onChange={(e) =>
                  modificar(espacio.id, {
                    nombre: e.target.value,
                  })
                }
              />
            </div>

            <div className="schedule-label">
              Días de funcionamiento
            </div>

            <div className="days-selector">
              {DIAS.map((dia) => (
                <button
                  type="button"
                  key={dia.id}
                  className={
                    espacio.dias.includes(
                      dia.id
                    )
                      ? "day-button active"
                      : "day-button"
                  }
                  onClick={() =>
                    cambiarDia(
                      espacio,
                      dia.id
                    )
                  }
                >
                  {dia.corto}
                </button>
              ))}
            </div>

            <div className="hours-grid">
              <label>
                <span>
                  <Clock3 size={14} />
                  Apertura
                </span>

                <input
                  type="time"
                  value={espacio.abre}
                  onChange={(e) =>
                    modificar(espacio.id, {
                      abre: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                <span>
                  <Clock3 size={14} />
                  Cierre
                </span>

                <input
                  type="time"
                  value={espacio.cierra}
                  onChange={(e) =>
                    modificar(espacio.id, {
                      cierra:
                        e.target.value,
                    })
                  }
                />
              </label>
            </div>

            <label className="space-active-row">
              <input
                type="checkbox"
                checked={espacio.activo}
                onChange={(e) =>
                  modificar(espacio.id, {
                    activo:
                      e.target.checked,
                  })
                }
              />

              <span>Espacio activo</span>
            </label>
          </article>
        ))}
      </section>
    </>
  );
}
