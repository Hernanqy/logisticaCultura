"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock3,
  RotateCcw,
  Truck,
} from "lucide-react";

import type {
  SolicitudLogistica,
} from "@/types/logistica";

const STORAGE_KEY =
  "gi-logistica-solicitudes";

type MovimientoHoy = {
  id: string;
  solicitudId: string;
  tipo: "retiro" | "devolucion";
  hora: string;
  detalle: string;
  origen: string;
  destino: string;
  urgente: boolean;
  estado: string;
};

function hoyISO() {
  const fecha = new Date();

  const y = fecha.getFullYear();

  const m = String(
    fecha.getMonth() + 1
  ).padStart(2, "0");

  const d = String(
    fecha.getDate()
  ).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function textoEstado(
  estado: string
) {
  if (estado === "aprobada") {
    return "Aprobada";
  }

  if (
    estado === "en_ejecucion"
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

export function OperativoHoy() {
  const [
    solicitudes,
    setSolicitudes,
  ] =
    useState<
      SolicitudLogistica[]
    >([]);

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
  }, []);

  const hoy =
    hoyISO();

  const movimientosHoy =
    useMemo(() => {
      const resultado:
        MovimientoHoy[] = [];

      solicitudes.forEach(
        (solicitud) => {
          if (
            solicitud.fechaRetiro ===
            hoy
          ) {
            resultado.push({
              id:
                `${solicitud.id}-retiro`,

              solicitudId:
                solicitud.id,

              tipo: "retiro",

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
            });
          }

          if (
            solicitud
              .fechaDevolucion ===
            hoy
          ) {
            resultado.push({
              id:
                `${solicitud.id}-devolucion`,

              solicitudId:
                solicitud.id,

              tipo:
                "devolucion",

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
            });
          }
        }
      );

      return resultado.sort(
        (a, b) =>
          a.hora.localeCompare(
            b.hora
          )
      );
    }, [
      solicitudes,
      hoy,
    ]);

  const pendientes =
    solicitudes.filter(
      (item) =>
        item.estado ===
        "pendiente"
    );

  const urgentes =
    solicitudes.filter(
      (item) =>
        item.urgente &&
        item.estado !==
          "finalizada"
    );

  const atrasadas =
    solicitudes.filter(
      (item) => {
        if (
          item.estado ===
          "finalizada"
        ) {
          return false;
        }

        const fechaControl =
          item.fechaDevolucion ||
          item.fechaRetiro;

        return (
          fechaControl &&
          fechaControl < hoy
        );
      }
    );

  function cambiarEstado(
    id: string,
    estado:
      | "en_ejecucion"
      | "finalizada"
  ) {
    const nuevas =
      solicitudes.map(
        (item) =>
          item.id === id
            ? {
                ...item,
                estado,
              }
            : item
      );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nuevas)
    );

    setSolicitudes(nuevas);
  }

  return (
    <>
      <section className="daily-summary">
        <div className="daily-summary-card primary">
          <CalendarClock
            size={22}
          />

          <span>Hoy</span>

          <strong>
            {
              movimientosHoy.length
            }
          </strong>
        </div>

        <div className="daily-summary-card">
          <Clock3 size={22} />

          <span>
            Pendientes
          </span>

          <strong>
            {pendientes.length}
          </strong>
        </div>

        <div
          className={`daily-summary-card ${
            atrasadas.length > 0
              ? "warning"
              : ""
          }`}
        >
          <AlertTriangle
            size={22}
          />

          <span>
            Atrasados
          </span>

          <strong>
            {atrasadas.length}
          </strong>
        </div>

        <div
          className={`daily-summary-card ${
            urgentes.length > 0
              ? "urgent"
              : ""
          }`}
        >
          <AlertTriangle
            size={22}
          />

          <span>
            Urgentes
          </span>

          <strong>
            {urgentes.length}
          </strong>
        </div>
      </section>


      <section className="daily-section">
        <header>
          <div>
            <span className="eyebrow">
              OPERATIVO
            </span>

            <h2>
              Qué hay que hacer hoy
            </h2>
          </div>

          <span className="daily-count">
            {
              movimientosHoy.length
            }
          </span>
        </header>

        {movimientosHoy.length ===
        0 ? (
          <div className="daily-empty">
            <CheckCircle2
              size={26}
            />

            <div>
              <strong>
                Sin movimientos
                programados
              </strong>

              <span>
                No hay retiros ni
                devoluciones cargados
                para hoy.
              </span>
            </div>
          </div>
        ) : (
          <div className="daily-list">
            {movimientosHoy.map(
              (movimiento) => (
                <article
                  key={
                    movimiento.id
                  }
                  className="daily-task"
                >
                  <Link
                    href={`/solicitudes/${movimiento.solicitudId}`}
                    className="daily-task-main"
                  >
                    <div
                      className={`daily-task-icon ${movimiento.tipo}`}
                    >
                      {movimiento.tipo ===
                      "retiro" ? (
                        <Truck
                          size={20}
                        />
                      ) : (
                        <RotateCcw
                          size={20}
                        />
                      )}
                    </div>

                    <div className="daily-task-content">
                      <div className="daily-task-heading">
                        <span>
                          {movimiento.tipo ===
                          "retiro"
                            ? "RETIRO"
                            : "DEVOLUCIÓN"}
                        </span>

                        {movimiento.urgente ? (
                          <b>
                            URGENTE
                          </b>
                        ) : null}
                      </div>

                      <strong>
                        {
                          movimiento.detalle
                        }
                      </strong>

                      <small>
                        {movimiento.origen}
                        {" → "}
                        {movimiento.destino}
                      </small>
                    </div>

                    <div className="daily-task-time">
                      <Clock3
                        size={15}
                      />

                      <strong>
                        {movimiento.hora ||
                          "--:--"}
                      </strong>
                    </div>

                    <ChevronRight
                      size={19}
                      className="request-chevron"
                    />
                  </Link>

                  <div className="daily-task-actions">
                    <span
                      className={`status ${movimiento.estado}`}
                    >
                      {textoEstado(
                        movimiento.estado
                      )}
                    </span>

                    {movimiento.estado ===
                    "aprobada" ? (
                      <button
                        type="button"
                        onClick={() =>
                          cambiarEstado(
                            movimiento.solicitudId,
                            "en_ejecucion"
                          )
                        }
                      >
                        Iniciar
                      </button>
                    ) : null}

                    {movimiento.estado ===
                    "en_ejecucion" ? (
                      <button
                        type="button"
                        className="finish-button"
                        onClick={() =>
                          cambiarEstado(
                            movimiento.solicitudId,
                            "finalizada"
                          )
                        }
                      >
                        Finalizar
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </section>


      {pendientes.length > 0 ? (
        <section className="daily-section compact">
          <header>
            <div>
              <span className="eyebrow">
                REVISAR
              </span>

              <h2>
                Solicitudes pendientes
              </h2>
            </div>

            <span className="daily-count neutral">
              {pendientes.length}
            </span>
          </header>

          <div className="compact-list">
            {pendientes
              .slice(0, 5)
              .map(
                (solicitud) => (
                  <Link
                    key={
                      solicitud.id
                    }
                    href={`/solicitudes/${solicitud.id}`}
                    className="compact-row"
                  >
                    <div>
                      <strong>
                        {
                          solicitud.detalle
                        }
                      </strong>

                      <span>
                        {
                          solicitud.solicitante
                        }
                      </span>
                    </div>

                    <ChevronRight
                      size={18}
                    />
                  </Link>
                )
              )}
          </div>

          {pendientes.length > 5 ? (
            <Link
              href="/solicitudes"
              className="daily-more"
            >
              Ver todas las solicitudes
            </Link>
          ) : null}
        </section>
      ) : null}


      {atrasadas.length > 0 ? (
        <section className="daily-section compact warning-section">
          <header>
            <div>
              <span className="eyebrow">
                ATENCIÓN
              </span>

              <h2>
                Movimientos atrasados
              </h2>
            </div>

            <span className="daily-count warning">
              {atrasadas.length}
            </span>
          </header>

          <div className="compact-list">
            {atrasadas.map(
              (solicitud) => (
                <Link
                  key={
                    solicitud.id
                  }
                  href={`/solicitudes/${solicitud.id}`}
                  className="compact-row"
                >
                  <div>
                    <strong>
                      {
                        solicitud.detalle
                      }
                    </strong>

                    <span>
                      Devolución prevista:{" "}
                      {
                        solicitud.fechaDevolucion
                      }
                    </span>
                  </div>

                  <ChevronRight
                    size={18}
                  />
                </Link>
              )
            )}
          </div>
        </section>
      ) : null}


      {urgentes.length > 0 ? (
        <section className="daily-section compact urgent-section">
          <header>
            <div>
              <span className="eyebrow">
                URGENCIAS
              </span>

              <h2>
                Solicitudes urgentes
              </h2>
            </div>

            <span className="daily-count urgent">
              {urgentes.length}
            </span>
          </header>

          <div className="compact-list">
            {urgentes.map(
              (solicitud) => (
                <Link
                  key={
                    solicitud.id
                  }
                  href={`/solicitudes/${solicitud.id}`}
                  className="compact-row"
                >
                  <div>
                    <strong>
                      {
                        solicitud.detalle
                      }
                    </strong>

                    <span>
                      {
                        solicitud.solicitante
                      }
                      {" · "}
                      {
                        solicitud.fechaRetiro
                      }
                    </span>
                  </div>

                  <ChevronRight
                    size={18}
                  />
                </Link>
              )
            )}
          </div>
        </section>
      ) : null}
    </>
  );
}
