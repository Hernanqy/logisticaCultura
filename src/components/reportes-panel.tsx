"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Package,
  Truck,
} from "lucide-react";

import type { SolicitudLogistica } from "@/types/logistica";
import type { PrestamoDependencia } from "@/types/prestamos";
import type { RecursoInventario } from "@/types/inventario";
import type { HitoLogisticoAnual } from "@/types/planificacion-anual";

const SOLICITUDES_KEY = "gi-logistica-solicitudes";
const PRESTAMOS_KEY = "gi-logistica-prestamos";
const INVENTARIO_KEY = "gi-logistica-inventario";
const ANUAL_KEY = "gi-logistica-hitos-anuales";

export function ReportesPanel() {
  const [solicitudes, setSolicitudes] =
    useState<SolicitudLogistica[]>([]);

  const [prestamos, setPrestamos] =
    useState<PrestamoDependencia[]>([]);

  const [inventario, setInventario] =
    useState<RecursoInventario[]>([]);

  const [eventos, setEventos] =
    useState<HitoLogisticoAnual[]>([]);

  useEffect(() => {
    setSolicitudes(
      JSON.parse(
        localStorage.getItem(SOLICITUDES_KEY) ?? "[]"
      )
    );

    setPrestamos(
      JSON.parse(
        localStorage.getItem(PRESTAMOS_KEY) ?? "[]"
      )
    );

    setInventario(
      JSON.parse(
        localStorage.getItem(INVENTARIO_KEY) ?? "[]"
      )
    );

    setEventos(
      JSON.parse(
        localStorage.getItem(ANUAL_KEY) ?? "[]"
      )
    );
  }, []);

  const datos = useMemo(() => {
    const pendientes = solicitudes.filter(
      (item) => item.estado === "pendiente"
    ).length;

    const aprobadas = solicitudes.filter(
      (item) => item.estado === "aprobada"
    ).length;

    const enEjecucion = solicitudes.filter(
      (item) => item.estado === "en_ejecucion"
    ).length;

    const finalizadas = solicitudes.filter(
      (item) => item.estado === "finalizada"
    ).length;

    const urgentes = solicitudes.filter(
      (item) =>
        item.urgente &&
        item.estado !== "finalizada"
    ).length;

    const prestamosActivos = prestamos.filter(
      (item) =>
        item.estado === "autorizado" ||
        item.estado === "retirado"
    ).length;

    const prestamosDevueltos = prestamos.filter(
      (item) => item.estado === "devuelto"
    ).length;

    const totalInventario = inventario.reduce(
      (total, item) =>
        total + item.cantidadTotal,
      0
    );

    const eventosAltaDemanda = eventos.filter(
      (item) =>
        item.nivel === "alto" ||
        item.nivel === "critico"
    ).length;

    return {
      pendientes,
      aprobadas,
      enEjecucion,
      finalizadas,
      urgentes,
      prestamosActivos,
      prestamosDevueltos,
      totalInventario,
      eventosAltaDemanda,
    };
  }, [
    solicitudes,
    prestamos,
    inventario,
    eventos,
  ]);

  return (
    <>
      <section className="reports-grid">
        <article>
          <ClipboardList size={22} />
          <span>Solicitudes pendientes</span>
          <strong>{datos.pendientes}</strong>
        </article>

        <article>
          <Truck size={22} />
          <span>En ejecución</span>
          <strong>{datos.enEjecucion}</strong>
        </article>

        <article>
          <AlertTriangle size={22} />
          <span>Urgencias abiertas</span>
          <strong>{datos.urgentes}</strong>
        </article>

        <article>
          <CheckCircle2 size={22} />
          <span>Finalizadas</span>
          <strong>{datos.finalizadas}</strong>
        </article>
      </section>

      <section className="report-block">
        <header>
          <ArrowLeftRight size={20} />

          <div>
            <strong>
              Préstamos entre dependencias
            </strong>

            <span>
              Estado general de movimientos
            </span>
          </div>
        </header>

        <div className="report-values">
          <div>
            <span>Activos</span>
            <strong>
              {datos.prestamosActivos}
            </strong>
          </div>

          <div>
            <span>Devueltos</span>
            <strong>
              {datos.prestamosDevueltos}
            </strong>
          </div>
        </div>
      </section>

      <section className="report-block">
        <header>
          <Package size={20} />

          <div>
            <strong>
              Recursos
            </strong>

            <span>
              Inventario registrado
            </span>
          </div>
        </header>

        <div className="report-values">
          <div>
            <span>
              Tipos de recursos
            </span>

            <strong>
              {inventario.length}
            </strong>
          </div>

          <div>
            <span>
              Unidades registradas
            </span>

            <strong>
              {datos.totalInventario}
            </strong>
          </div>
        </div>
      </section>

      <section className="report-block">
        <header>
          <CalendarDays size={20} />

          <div>
            <strong>
              Planificación anual
            </strong>

            <span>
              Actividades con impacto logístico
            </span>
          </div>
        </header>

        <div className="report-values">
          <div>
            <span>
              Eventos cargados
            </span>

            <strong>
              {eventos.length}
            </strong>
          </div>

          <div>
            <span>
              Alta / crítica
            </span>

            <strong>
              {datos.eventosAltaDemanda}
            </strong>
          </div>
        </div>
      </section>

      <div className="reports-note">
        <strong>
          Estos datos todavía son operativos.
        </strong>

        <span>
          Cuando conectemos Supabase podremos
          generar reportes por semana, mes,
          dependencia, vehículo y período.
        </span>
      </div>
    </>
  );
}
