"use client";

import Link from "next/link";
import {
  useParams,
} from "next/navigation";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  Package,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";

import {
  RECURSOS_LOGISTICOS,
  type HitoLogisticoAnual,
  type NivelLogistico,
} from "@/types/planificacion-anual";

const STORAGE_KEY =
  "gi-logistica-hitos-anuales";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function fechaPreparacion(
  fecha: string,
  dias: number
) {
  if (!fecha) return "";

  const valor = new Date(
    `${fecha}T12:00:00`
  );

  valor.setDate(
    valor.getDate() - dias
  );

  return valor.toLocaleDateString(
    "es-AR"
  );
}

function textoNivel(
  nivel: NivelLogistico
) {
  if (nivel === "critico") {
    return "Crítico";
  }

  if (nivel === "alto") {
    return "Alto";
  }

  if (nivel === "medio") {
    return "Medio";
  }

  return "Bajo";
}

export function MesLogistico() {
  const params =
    useParams<{
      anio: string;
      mes: string;
    }>();

  const anio =
    Number(params.anio);

  const numeroMes =
    Number(params.mes);

  const nombreMes =
    MESES[numeroMes - 1] ??
    "Mes";

  const [eventos, setEventos] =
    useState<HitoLogisticoAnual[]>(
      []
    );

  const [
    mostrarFormulario,
    setMostrarFormulario,
  ] = useState(false);

  const [nivel, setNivel] =
    useState<NivelLogistico>(
      "medio"
    );

  const [
    recursos,
    setRecursos,
  ] = useState<string[]>([]);

  useEffect(() => {
    const datos =
      localStorage.getItem(
        STORAGE_KEY
      );

    setEventos(
      datos
        ? JSON.parse(datos)
        : []
    );
  }, []);

  const eventosMes =
    useMemo(() => {
      const prefijo =
        `${anio}-${String(
          numeroMes
        ).padStart(2, "0")}`;

      return eventos
        .filter((evento) =>
          evento.fecha.startsWith(
            prefijo
          )
        )
        .sort((a, b) =>
          a.fecha.localeCompare(
            b.fecha
          )
        );
    }, [
      eventos,
      anio,
      numeroMes,
    ]);

  const eventosComplejos =
    eventosMes.filter(
      (evento) =>
        evento.nivel === "alto" ||
        evento.nivel === "critico"
    );

  const refuerzoSugerido =
    eventosComplejos.length > 0 ||
    eventosMes.length >= 4;

  function alternarRecurso(
    recurso: string
  ) {
    setRecursos((actuales) =>
      actuales.includes(recurso)
        ? actuales.filter(
            (item) =>
              item !== recurso
          )
        : [
            ...actuales,
            recurso,
          ]
    );
  }

  function guardar(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const form =
      new FormData(
        event.currentTarget
      );

    const nuevo: HitoLogisticoAnual =
      {
        id: crypto.randomUUID(),
        createdAt:
          new Date().toISOString(),

        nombre: String(
          form.get("nombre") ?? ""
        ),

        fecha: String(
          form.get("fecha") ?? ""
        ),

        area: String(
          form.get("area") ?? ""
        ),

        lugar: String(
          form.get("lugar") ?? ""
        ),

        nivel,

        recursos,

        anticipacionDias:
          Number(
            form.get(
              "anticipacion"
            ) ?? 7
          ),

        observaciones: String(
          form.get(
            "observaciones"
          ) ?? ""
        ),
      };

    const nuevos = [
      ...eventos,
      nuevo,
    ];

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nuevos)
    );

    setEventos(nuevos);
    setRecursos([]);
    setNivel("medio");
    setMostrarFormulario(false);
  }

  function eliminar(id: string) {
    const nuevos =
      eventos.filter(
        (evento) =>
          evento.id !== id
      );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nuevos)
    );

    setEventos(nuevos);
  }

  const mesInicial =
    `${anio}-${String(
      numeroMes
    ).padStart(2, "0")}-01`;

  return (
    <>
      <div className="month-detail-toolbar">
        <Link
          href="/calendario/anual"
          className="button secondary"
        >
          <ArrowLeft size={18} />
          Año
        </Link>

        <button
          type="button"
          className="button primary"
          onClick={() =>
            setMostrarFormulario(true)
          }
        >
          <Plus size={18} />
          Agregar evento
        </button>
      </div>

      <header className="month-title">
        <div>
          <span>
            {anio}
          </span>

          <h1>
            {nombreMes}
          </h1>
        </div>

        <div
          className={`reinforcement-box ${
            refuerzoSugerido
              ? "active"
              : ""
          }`}
        >
          <Users size={22} />

          <div>
            <span>
              REFUERZO
            </span>

            <strong>
              {refuerzoSugerido
                ? "Revisar"
                : "No previsto"}
            </strong>
          </div>
        </div>
      </header>

      <section className="month-summary">
        <div>
          <CalendarDays
            size={20}
          />

          <span>
            Eventos
          </span>

          <strong>
            {eventosMes.length}
          </strong>
        </div>

        <div>
          <AlertTriangle
            size={20}
          />

          <span>
            Alta complejidad
          </span>

          <strong>
            {
              eventosComplejos.length
            }
          </strong>
        </div>
      </section>

      {eventosMes.length === 0 ? (
        <section className="empty-state">
          <div className="empty-icon">
            <CalendarDays
              size={31}
            />
          </div>

          <strong>
            Sin eventos previstos
          </strong>

          <p>
            Cargá solamente los
            eventos que tengan impacto
            logístico.
          </p>

          <button
            className="button primary"
            type="button"
            onClick={() =>
              setMostrarFormulario(
                true
              )
            }
          >
            <Plus size={18} />
            Agregar evento
          </button>
        </section>
      ) : (
        <section className="annual-events-list">
          {eventosMes.map(
            (evento) => (
              <article
                key={evento.id}
                className="annual-event-card"
              >
                <div className="annual-event-date">
                  <span>
                    {new Date(
                      `${evento.fecha}T12:00:00`
                    ).toLocaleDateString(
                      "es-AR",
                      {
                        day: "2-digit",
                      }
                    )}
                  </span>

                  <small>
                    {new Date(
                      `${evento.fecha}T12:00:00`
                    )
                      .toLocaleDateString(
                        "es-AR",
                        {
                          weekday:
                            "short",
                        }
                      )
                      .replace(
                        ".",
                        ""
                      )}
                  </small>
                </div>

                <div className="annual-event-content">
                  <div className="annual-event-heading">
                    <div>
                      <span
                        className={`annual-level ${evento.nivel}`}
                      >
                        {textoNivel(
                          evento.nivel
                        )}
                      </span>

                      <h3>
                        {
                          evento.nombre
                        }
                      </h3>

                      <p>
                        {evento.area}
                        {evento.lugar
                          ? ` · ${evento.lugar}`
                          : ""}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="delete-icon-button"
                      onClick={() =>
                        eliminar(
                          evento.id
                        )
                      }
                    >
                      <Trash2
                        size={17}
                      />
                    </button>
                  </div>

                  {evento.recursos.length >
                  0 ? (
                    <div className="annual-resource-tags">
                      {evento.recursos.map(
                        (recurso) => (
                          <span
                            key={
                              recurso
                            }
                          >
                            {recurso}
                          </span>
                        )
                      )}
                    </div>
                  ) : null}

                  <div className="anticipation-row">
                    <Clock3
                      size={15}
                    />

                    <span>
                      Preparación sugerida
                      desde el{" "}
                      <strong>
                        {fechaPreparacion(
                          evento.fecha,
                          evento.anticipacionDias
                        )}
                      </strong>
                    </span>
                  </div>

                  {evento.observaciones ? (
                    <p className="annual-notes">
                      {
                        evento.observaciones
                      }
                    </p>
                  ) : null}
                </div>
              </article>
            )
          )}
        </section>
      )}

      {mostrarFormulario ? (
        <div className="annual-form-layer">
          <div className="annual-form-card">
            <header>
              <div>
                <span className="eyebrow">
                  PLANIFICACIÓN
                </span>

                <h2>
                  Nuevo evento
                </h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() =>
                  setMostrarFormulario(
                    false
                  )
                }
              >
                <X size={20} />
              </button>
            </header>

            <form
              onSubmit={guardar}
              className="annual-event-form"
            >
              <label>
                <span>
                  Evento / actividad
                </span>

                <input
                  name="nombre"
                  placeholder="Ej. Aplauso al Asador"
                  required
                />
              </label>

              <div className="form-grid">
                <label>
                  <span>
                    Fecha
                  </span>

                  <input
                    name="fecha"
                    type="date"
                    defaultValue={
                      mesInicial
                    }
                    required
                  />
                </label>

                <label>
                  <span>
                    Área responsable
                  </span>

                  <input
                    name="area"
                    placeholder="Ej. Cultura"
                    required
                  />
                </label>
              </div>

              <label>
                <span>
                  Lugar
                </span>

                <input
                  name="lugar"
                  placeholder="Ej. Sierras Bayas"
                />
              </label>

              <label>
                <span>
                  Impacto logístico
                </span>

                <div className="logistic-level-selector">
                  {(
                    [
                      "bajo",
                      "medio",
                      "alto",
                      "critico",
                    ] as NivelLogistico[]
                  ).map(
                    (item) => (
                      <button
                        key={item}
                        type="button"
                        className={
                          nivel ===
                          item
                            ? `logistic-level active ${item}`
                            : `logistic-level ${item}`
                        }
                        onClick={() =>
                          setNivel(
                            item
                          )
                        }
                      >
                        {textoNivel(
                          item
                        )}
                      </button>
                    )
                  )}
                </div>
              </label>

              <div>
                <span className="form-label">
                  Recursos que probablemente
                  necesite
                </span>

                <div className="resource-selector">
                  {RECURSOS_LOGISTICOS.map(
                    (recurso) => (
                      <button
                        type="button"
                        key={
                          recurso
                        }
                        onClick={() =>
                          alternarRecurso(
                            recurso
                          )
                        }
                        className={
                          recursos.includes(
                            recurso
                          )
                            ? "resource-option active"
                            : "resource-option"
                        }
                      >
                        <Package
                          size={15}
                        />
                        {recurso}
                      </button>
                    )
                  )}
                </div>
              </div>

              <label>
                <span>
                  Anticipación necesaria
                </span>

                <select
                  name="anticipacion"
                  defaultValue="7"
                >
                  <option value="3">
                    3 días antes
                  </option>

                  <option value="7">
                    7 días antes
                  </option>

                  <option value="15">
                    15 días antes
                  </option>

                  <option value="30">
                    30 días antes
                  </option>
                </select>
              </label>

              <label>
                <span>
                  Observaciones
                </span>

                <textarea
                  name="observaciones"
                  placeholder="Información útil para anticipar la logística..."
                />
              </label>

              <div className="form-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() =>
                    setMostrarFormulario(
                      false
                    )
                  }
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="button primary"
                >
                  Guardar evento
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
