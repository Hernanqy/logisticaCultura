"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Printer,
  Truck,
  UserRound,
} from "lucide-react";

import type { SolicitudLogistica } from "@/types/logistica";

const STORAGE_KEY =
  "gi-logistica-solicitudes";

export default function OrdenPage() {
  const params = useParams<{ id: string }>();

  const [solicitud, setSolicitud] =
    useState<SolicitudLogistica | null>(null);

  useEffect(() => {
    const datos = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]"
    ) as SolicitudLogistica[];

    setSolicitud(
      datos.find(
        (item) => item.id === params.id
      ) ?? null
    );
  }, [params.id]);

  if (!solicitud) {
    return (
      <main className="section-page">
        <p>Cargando orden...</p>
      </main>
    );
  }

  return (
    <main className="order-page">
      <div className="order-toolbar no-print">
        <Link
          href={`/solicitudes/${solicitud.id}`}
          className="button secondary"
        >
          <ArrowLeft size={18} />
          Volver
        </Link>

        <button
          className="button primary"
          onClick={() => window.print()}
        >
          <Printer size={18} />
          Imprimir / PDF
        </button>
      </div>

      <article className="order-sheet">
        <header className="order-header">
          <div className="order-brand">
            <div className="brand-mark">
              LC
            </div>

            <div>
              <span>
                CULTURA · OLAVARRÍA
              </span>
              <strong>
                Gestión Logística
              </strong>
            </div>
          </div>

          <div className="order-number">
            <span>ORDEN DE RETIRO</span>
            <strong>
              #{solicitud.id
                .slice(0, 8)
                .toUpperCase()}
            </strong>
          </div>
        </header>

        <section className="order-highlight">
          <Truck size={25} />

          <div>
            <span>MOVIMIENTO</span>
            <strong>
              {solicitud.solicitante}
              {" → "}
              {solicitud.prestadora}
            </strong>
          </div>
        </section>

        <section className="order-section">
          <h2>Material / recurso</h2>

          <p className="order-big">
            {solicitud.detalle}
          </p>

          <div className="order-field">
            <span>Motivo / actividad</span>
            <strong>{solicitud.motivo}</strong>
          </div>
        </section>

        <section className="order-section">
          <h2>
            <CalendarDays size={18} />
            Retiro y devolución
          </h2>

          <div className="order-grid">
            <div>
              <span>RETIRO</span>
              <strong>
                {solicitud.fechaRetiro}
              </strong>
              <b>{solicitud.horaRetiro}</b>
            </div>

            <div>
              <span>DEVOLUCIÓN</span>
              <strong>
                {solicitud.fechaDevolucion}
              </strong>
              <b>
                {solicitud.horaDevolucion}
              </b>
            </div>
          </div>
        </section>

        <section className="order-section">
          <h2>
            <UserRound size={18} />
            Responsables
          </h2>

          <div className="order-grid">
            <div>
              <span>ENTREGA</span>
              <strong>
                {solicitud.responsableEntrega}
              </strong>
            </div>

            <div>
              <span>RECEPCIÓN</span>
              <strong>
                {solicitud.responsableRecepcion}
              </strong>
              <b>{solicitud.contacto}</b>
            </div>
          </div>
        </section>

        <section className="order-section">
          <h2>Asignación logística</h2>

          <div className="order-field">
            <span>Personal</span>
            <strong>
              {solicitud.personalAsignado ||
                "Sin especificar"}
            </strong>
          </div>

          <div className="order-field">
            <span>Vehículo</span>
            <strong>
              {solicitud.vehiculo ||
                "No requiere / sin asignar"}
            </strong>
          </div>

          {solicitud.observacionesValidacion ? (
            <div className="order-field">
              <span>
                Indicaciones de coordinación
              </span>
              <strong>
                {
                  solicitud.observacionesValidacion
                }
              </strong>
            </div>
          ) : null}
        </section>

        <section className="signatures">
          <div>
            <span>
              Firma / confirmación de entrega
            </span>
          </div>

          <div>
            <span>
              Firma / confirmación de recepción
            </span>
          </div>
        </section>

        <footer className="order-footer">
          Esta orden acompaña el movimiento
          hasta su devolución y cierre.
        </footer>
      </article>
    </main>
  );
}
