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
  Plus,
} from "lucide-react";

import type {
  HitoLogisticoAnual,
  NivelLogistico,
} from "@/types/planificacion-anual";

const STORAGE_KEY =
  "gi-logistica-hitos-anuales";

const YEAR_KEY =
  "gi-logistica-anio-calendario";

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

function nivelMes(
  eventos: HitoLogisticoAnual[]
): NivelLogistico | "sin_carga" {
  if (eventos.length === 0) {
    return "sin_carga";
  }

  if (
    eventos.some(
      (evento) =>
        evento.nivel === "critico"
    )
  ) {
    return "critico";
  }

  if (
    eventos.some(
      (evento) =>
        evento.nivel === "alto"
    ) ||
    eventos.length >= 4
  ) {
    return "alto";
  }

  if (
    eventos.some(
      (evento) =>
        evento.nivel === "medio"
    ) ||
    eventos.length >= 2
  ) {
    return "medio";
  }

  return "bajo";
}

function textoNivel(
  nivel:
    | NivelLogistico
    | "sin_carga"
) {
  if (nivel === "critico") {
    return "Carga crítica";
  }

  if (nivel === "alto") {
    return "Carga alta";
  }

  if (nivel === "medio") {
    return "Carga media";
  }

  if (nivel === "bajo") {
    return "Carga baja";
  }

  return "Sin carga prevista";
}

export function CalendarioAnual() {
  const [anio, setAnio] =
    useState(new Date().getFullYear());

  const [eventos, setEventos] =
    useState<HitoLogisticoAnual[]>([]);

  useEffect(() => {
    const guardado =
      localStorage.getItem(YEAR_KEY);

    if (guardado) {
      setAnio(Number(guardado));
    }

    const datos =
      localStorage.getItem(STORAGE_KEY);

    setEventos(
      datos ? JSON.parse(datos) : []
    );
  }, []);

  function cambiarAnio(nuevo: number) {
    setAnio(nuevo);

    localStorage.setItem(
      YEAR_KEY,
      String(nuevo)
    );
  }

  const eventosAnio = useMemo(
    () =>
      eventos.filter((evento) =>
        evento.fecha.startsWith(
          `${anio}-`
        )
      ),
    [eventos, anio]
  );

  const mesesConRefuerzo =
    useMemo(() => {
      return MESES.filter(
        (_, indice) => {
          const mes = String(
            indice + 1
          ).padStart(2, "0");

          const datosMes =
            eventosAnio.filter(
              (evento) =>
                evento.fecha.startsWith(
                  `${anio}-${mes}`
                )
            );

          const nivel =
            nivelMes(datosMes);

          return (
            nivel === "alto" ||
            nivel === "critico"
          );
        }
      ).length;
    }, [eventosAnio, anio]);

  return (
    <>
      <div className="annual-toolbar">
        <button
          className="icon-button"
          type="button"
          onClick={() =>
            cambiarAnio(anio - 1)
          }
        >
          <ArrowLeft size={19} />
        </button>

        <div className="annual-year">
          <span>
            PLANIFICACIÓN ANUAL
          </span>

          <strong>{anio}</strong>
        </div>

        <button
          className="icon-button"
          type="button"
          onClick={() =>
            cambiarAnio(anio + 1)
          }
        >
          <ArrowRight size={19} />
        </button>
      </div>

      <section className="annual-summary">
        <div>
          <CalendarDays size={20} />

          <span>
            Eventos previstos
          </span>

          <strong>
            {eventosAnio.length}
          </strong>
        </div>

        <div>
          <AlertTriangle size={20} />

          <span>
            Meses con posible refuerzo
          </span>

          <strong>
            {mesesConRefuerzo}
          </strong>
        </div>
      </section>

      <section className="months-grid">
        {MESES.map(
          (nombre, indice) => {
            const numeroMes =
              indice + 1;

            const mesTexto =
              String(
                numeroMes
              ).padStart(2, "0");

            const eventosMes =
              eventosAnio.filter(
                (evento) =>
                  evento.fecha.startsWith(
                    `${anio}-${mesTexto}`
                  )
              );

            const nivel =
              nivelMes(eventosMes);

            return (
              <Link
                key={nombre}
                href={`/calendario/anual/${anio}/${numeroMes}`}
                className={`month-card ${nivel}`}
              >
                <header>
                  <span>
                    {String(
                      numeroMes
                    ).padStart(2, "0")}
                  </span>

                  <Plus size={17} />
                </header>

                <h2>{nombre}</h2>

                <div className="month-event-count">
                  {eventosMes.length === 0
                    ? "Sin eventos cargados"
                    : `${eventosMes.length} ${
                        eventosMes.length ===
                        1
                          ? "evento"
                          : "eventos"
                      }`}
                </div>

                <footer>
                  <span
                    className={`load-indicator ${nivel}`}
                  />

                  {textoNivel(nivel)}
                </footer>
              </Link>
            );
          }
        )}
      </section>

      <div className="annual-help">
        <strong>
          ¿Para qué sirve esta pantalla?
        </strong>

        <span>
          No organiza el trabajo diario.
          Permite detectar con anticipación
          cuándo Logística tendrá períodos
          de mayor demanda.
        </span>
      </div>
    </>
  );
}
