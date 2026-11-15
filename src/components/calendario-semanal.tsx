"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Package,
  RotateCcw,
  Sparkles,
  Truck,
} from "lucide-react";

import type {
  SolicitudLogistica,
} from "@/types/logistica";

import type {
  HitoLogisticoAnual,
} from "@/types/planificacion-anual";

import {
  diasHastaEvento,
  fechaPreparacionTexto,
  preparacionesDeSemana,
} from "@/lib/planificacion-logistica";

const STORAGE_KEY =
  "gi-logistica-solicitudes";

const ANNUAL_KEY =
  "gi-logistica-hitos-anuales";

const DIAS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

function inicioSemana(
  fecha: Date
) {
  const copia =
    new Date(fecha);

  const dia =
    copia.getDay();

  const diferencia =
    dia === 0
      ? -6
      : 1 - dia;

  copia.setDate(
    copia.getDate() +
      diferencia
  );

  copia.setHours(
    12,
    0,
    0,
    0
  );

  return copia;
}

function fechaISO(
  fecha: Date
) {
  const y =
    fecha.getFullYear();

  const m =
    String(
      fecha.getMonth() + 1
    ).padStart(2, "0");

  const d =
    String(
      fecha.getDate()
    ).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function fechaCorta(
  fecha: Date
) {
  return fecha.toLocaleDateString(
    "es-AR",
    {
      day: "2-digit",
      month: "2-digit",
    }
  );
}

function textoEstado(
  estado: string
) {
  if (
    estado === "aprobada"
  ) {
    return "Aprobada";
  }

  if (
    estado ===
    "en_ejecucion"
  ) {
    return "En ejecución";
  }

  if (
    estado === "finalizada"
  ) {
    return "Finalizada";
  }

  return "Pendiente";
}

type Movimiento = {
  id: string;
  solicitudId: string;

  tipo:
    | "retiro"
    | "devolucion";

  fecha: string;
  hora: string;

  detalle: string;

  origen: string;
  destino: string;

  urgente: boolean;
  estado: string;

  vehiculo?: string;
};

export function CalendarioSemanal() {
  const [
    solicitudes,
    setSolicitudes,
  ] =
    useState<
      SolicitudLogistica[]
    >([]);

  const [
    hitosAnuales,
    setHitosAnuales,
  ] =
    useState<
      HitoLogisticoAnual[]
    >([]);

  const [
    semanaBase,
    setSemanaBase,
  ] =
    useState(() =>
      inicioSemana(
        new Date()
      )
    );

  useEffect(() => {
    const datos =
      localStorage.getItem(
        STORAGE_KEY
      );

    setSolicitudes(
      datos
        ? JSON.parse(datos)
        : []
    );

    const datosAnuales =
      localStorage.getItem(
        ANNUAL_KEY
      );

    setHitosAnuales(
      datosAnuales
        ? JSON.parse(
            datosAnuales
          )
        : []
    );
  }, []);

  const diasSemana =
    useMemo(() => {
      return Array.from(
        { length: 7 },
        (_, index) => {
          const fecha =
            new Date(
              semanaBase
            );

          fecha.setDate(
            semanaBase.getDate() +
              index
          );

          return {
            fecha,
            iso:
              fechaISO(fecha),
          };
        }
      );
    }, [semanaBase]);

  const movimientos =
    useMemo(() => {
      const resultado:
        Movimiento[] = [];

      solicitudes.forEach(
        (solicitud) => {
          if (
            solicitud.fechaRetiro
          ) {
            resultado.push({
              id:
                `${solicitud.id}-retiro`,

              solicitudId:
                solicitud.id,

              tipo: "retiro",

              fecha:
                solicitud.fechaRetiro,

              hora:
                solicitud.horaRetiro,

              detalle:
                solicitud.detalle,

              origen:
                solicitud.prestadora,

              destino:
                solicitud.solicitante,

              urgente:
                solicitud.urgente,

              estado:
                solicitud.estado,

              vehiculo:
                solicitud.vehiculo,
            });
          }

          if (
            solicitud
              .fechaDevolucion
          ) {
            resultado.push({
              id:
                `${solicitud.id}-devolucion`,

              solicitudId:
                solicitud.id,

              tipo:
                "devolucion",

              fecha:
                solicitud
                  .fechaDevolucion,

              hora:
                solicitud
                  .horaDevolucion,

              detalle:
                solicitud.detalle,

              origen:
                solicitud.solicitante,

              destino:
                solicitud.prestadora,

              urgente:
                solicitud.urgente,

              estado:
                solicitud.estado,

              vehiculo:
                solicitud.vehiculo,
            });
          }
        }
      );

      return resultado.sort(
        (a, b) =>
          `${a.fecha} ${a.hora}`.localeCompare(
            `${b.fecha} ${b.hora}`
          )
      );
    }, [solicitudes]);

  const inicio =
    diasSemana[0]?.fecha;

  const fin =
    diasSemana[6]?.fecha;

  const preparaciones =
    useMemo(() => {
      if (
        !inicio ||
        !fin
      ) {
        return [];
      }

      return preparacionesDeSemana(
        hitosAnuales,
        inicio,
        fin
      );
    }, [
      hitosAnuales,
      inicio,
      fin,
    ]);

  function semanaAnterior() {
    const nueva =
      new Date(
        semanaBase
      );

    nueva.setDate(
      nueva.getDate() - 7
    );

    setSemanaBase(nueva);
  }

  function semanaSiguiente() {
    const nueva =
      new Date(
        semanaBase
      );

    nueva.setDate(
      nueva.getDate() + 7
    );

    setSemanaBase(nueva);
  }

  function semanaActual() {
    setSemanaBase(
      inicioSemana(
        new Date()
      )
    );
  }

  const movimientosSemana =
    movimientos.filter(
      (item) =>
        diasSemana.some(
          (dia) =>
            dia.iso ===
            item.fecha
        )
    );

  return (
    <>
      <div className="calendar-toolbar">
        <div className="calendar-nav">
          <button
            type="button"
            className="icon-button"
            onClick={
              semanaAnterior
            }
          >
            <ArrowLeft
              size={19}
            />
          </button>

          <div>
            <strong>
              {inicio
                ? fechaCorta(
                    inicio
                  )
                : ""}

              {" — "}

              {fin
                ? fechaCorta(fin)
                : ""}
            </strong>

            <span>
              Semana operativa
            </span>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={
              semanaSiguiente
            }
          >
            <ArrowRight
              size={19}
            />
          </button>
        </div>

        <button
          type="button"
          className="button secondary"
          onClick={
            semanaActual
          }
        >
          Semana actual
        </button>
      </div>


      <section className="week-preparation">
        <header className="week-preparation-header">
          <div>
            <Sparkles
              size={20}
            />

            <div>
              <strong>
                Preparar esta semana
              </strong>

              <span>
                Eventos importantes
                detectados desde
                la planificación anual
              </span>
            </div>
          </div>

          <span className="preparation-count">
            {
              preparaciones.length
            }
          </span>
        </header>

        {preparaciones.length ===
        0 ? (
          <div className="preparation-empty">
            No hay eventos de
            carga alta o crítica
            que requieran preparación
            durante esta semana.
          </div>
        ) : (
          <div className="preparation-list">
            {preparaciones.map(
              (evento) => {
                const dias =
                  inicio
                    ? diasHastaEvento(
                        evento,
                        inicio
                      )
                    : 0;

                const fecha =
                  new Date(
                    `${evento.fecha}T12:00:00`
                  );

                const anio =
                  fecha.getFullYear();

                const mes =
                  fecha.getMonth() +
                  1;

                return (
                  <Link
                    key={
                      evento.id
                    }
                    href={`/calendario/anual/${anio}/${mes}`}
                    className={`preparation-card ${evento.nivel}`}
                  >
                    <div className="preparation-date">
                      <span>
                        {fecha.toLocaleDateString(
                          "es-AR",
                          {
                            day:
                              "2-digit",
                          }
                        )}
                      </span>

                      <small>
                        {fecha
                          .toLocaleDateString(
                            "es-AR",
                            {
                              month:
                                "short",
                            }
                          )
                          .replace(
                            ".",
                            ""
                          )}
                      </small>
                    </div>

                    <div className="preparation-content">
                      <div className="preparation-title">
                        <div>
                          <span
                            className={`annual-level ${evento.nivel}`}
                          >
                            {evento.nivel ===
                            "critico"
                              ? "Crítico"
                              : "Alto"}
                          </span>

                          <strong>
                            {
                              evento.nombre
                            }
                          </strong>
                        </div>

                        <span className="days-until">
                          {dias <= 0
                            ? "Esta semana"
                            : dias ===
                                1
                              ? "Falta 1 día"
                              : `Faltan ${dias} días`}
                        </span>
                      </div>

                      <p>
                        {evento.area}

                        {evento.lugar
                          ? ` · ${evento.lugar}`
                          : ""}
                      </p>

                      {evento
                        .recursos
                        .length >
                      0 ? (
                        <div className="preparation-resources">
                          {evento.recursos.map(
                            (
                              recurso
                            ) => (
                              <span
                                key={
                                  recurso
                                }
                              >
                                <Package
                                  size={
                                    12
                                  }
                                />

                                {
                                  recurso
                                }
                              </span>
                            )
                          )}
                        </div>
                      ) : null}

                      <div className="preparation-start">
                        Preparación prevista
                        desde el{" "}
                        <strong>
                          {fechaPreparacionTexto(
                            evento
                          )}
                        </strong>
                      </div>
                    </div>
                  </Link>
                );
              }
            )}
          </div>
        )}
      </section>


      <section className="week-board">
        {diasSemana.map(
          (dia, index) => {
            const movimientosDia =
              movimientos.filter(
                (item) =>
                  item.fecha ===
                  dia.iso
              );

            return (
              <article
                key={dia.iso}
                className="week-day"
              >
                <header className="week-day-header">
                  <span>
                    {DIAS[index]}
                  </span>

                  <strong>
                    {fechaCorta(
                      dia.fecha
                    )}
                  </strong>
                </header>

                <div className="week-day-content">
                  {movimientosDia.length ===
                  0 ? (
                    <div className="day-empty">
                      Sin movimientos
                    </div>
                  ) : (
                    movimientosDia.map(
                      (
                        movimiento
                      ) => (
                        <Link
                          href={`/solicitudes/${movimiento.solicitudId}`}
                          key={
                            movimiento.id
                          }
                          className={`calendar-event ${movimiento.tipo}`}
                        >
                          <div className="calendar-event-top">
                            <span className="event-type">
                              {movimiento.tipo ===
                              "retiro" ? (
                                <Truck
                                  size={
                                    14
                                  }
                                />
                              ) : (
                                <RotateCcw
                                  size={
                                    14
                                  }
                                />
                              )}

                              {movimiento.tipo ===
                              "retiro"
                                ? "Retiro"
                                : "Devolución"}
                            </span>

                            {movimiento.urgente ? (
                              <AlertTriangle
                                size={
                                  15
                                }
                                className="event-urgent"
                              />
                            ) : null}
                          </div>

                          <strong className="event-title">
                            {
                              movimiento.detalle
                            }
                          </strong>

                          <span className="event-route">
                            {
                              movimiento.origen
                            }

                            {" → "}

                            {
                              movimiento.destino
                            }
                          </span>

                          <div className="event-time">
                            <Clock3
                              size={
                                14
                              }
                            />

                            {movimiento.hora ||
                              "Sin hora"}
                          </div>

                          <div className="event-footer">
                            <span
                              className={`status ${movimiento.estado}`}
                            >
                              {textoEstado(
                                movimiento.estado
                              )}
                            </span>

                            {movimiento.vehiculo ? (
                              <small>
                                {
                                  movimiento.vehiculo
                                }
                              </small>
                            ) : null}
                          </div>
                        </Link>
                      )
                    )
                  )}
                </div>
              </article>
            );
          }
        )}
      </section>


      <section className="week-summary">
        <div>
          <CalendarDays
            size={20}
          />

          <span>
            Movimientos esta semana
          </span>

          <strong>
            {
              movimientosSemana.length
            }
          </strong>
        </div>

        <div>
          <AlertTriangle
            size={20}
          />

          <span>
            Urgentes
          </span>

          <strong>
            {
              movimientosSemana.filter(
                (item) =>
                  item.urgente
              ).length
            }
          </strong>
        </div>

        <div>
          <CheckCircle2
            size={20}
          />

          <span>
            Preparaciones
          </span>

          <strong>
            {
              preparaciones.length
            }
          </strong>
        </div>
      </section>
    </>
  );
}
