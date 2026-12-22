"use client";
import {useSolicitudes} from "@/lib/solicitudes";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  ChevronRight,
  Clock3,
  Plus,
} from "lucide-react";

import type { SolicitudLogistica } from "@/types/logistica";

const STORAGE_KEY = "gi-logistica-solicitudes";

function textoTipo(tipo: string) {
  if (tipo === "grande") return "Movimiento grande";
  if (tipo === "menor") return "Movimiento menor";
  return "Movimiento mediano";
}

function textoEstado(estado: string) {
  if (estado === "aprobada") return "Aprobada";
  if (estado === "en_ejecucion") return "En ejecución";
  if (estado === "finalizada") return "Finalizada";
  return "Pendiente";
}

export function SolicitudesPanel() {
  const {solicitudes,guardar,uid,cargando,aviso,ocupado}=useSolicitudes();
  const pendientes=solicitudes.filter(x=>!x.versionNube);
  return (
    <>
      {aviso && <p role="alert">{aviso}</p>}
      {!cargando&&!uid&&<p style={{color:"#8c4109"}}>Sin conexión a GI. Ingresá arriba para ver las solicitudes de tu cuenta. Los registros locales solo se ven en este navegador.</p>}
      {!!pendientes.length&&uid&&<section style={{background:"#fff4dc",padding:16,borderRadius:14}}>
       <strong>Solo en este equipo · {pendientes.length}</strong>
       <p>Elegí la solicitud que querés recuperar en tu cuenta de GI y ver en NEO.</p>
       {pendientes.map(x=><div key={x.id} style={{marginBlock:14,overflowWrap:"anywhere"}}>
        <p>{x.detalle} · {x.fechaRetiro} {x.horaRetiro}</p>
        <button className="button primary" disabled={ocupado} onClick={()=>void guardar(x,true)}>Sincronizar con neoGI</button>
       </div>)}
      </section>}
      <div className="module-top-action">
        <Link
          href="/solicitudes/nueva"
          className="button primary"
        >
          <Plus size={19} />
          Nueva solicitud
        </Link>
      </div>

      {cargando ? <p>Consultando solicitudes…</p> : aviso ? null : solicitudes.length === 0 ? (
        <section className="empty-state">
          <div className="empty-icon">
            <CalendarDays size={31} />
          </div>

          <strong>No hay solicitudes cargadas</strong>

          <p>
            Creá la primera para probar el circuito.
          </p>

          <Link
            href="/solicitudes/nueva"
            className="button primary"
          >
            <Plus size={18} />
            Crear solicitud
          </Link>
        </section>
      ) : (
        <section className="requests-list">
          {solicitudes.map((solicitud) => (
            <Link
              href={`/solicitudes/${solicitud.id}`}
              key={solicitud.id}
              className="request-card"
            >
              <div className="request-main">
                <div>
                  <div className="request-tags"><span className="request-type">{solicitud.versionNube?"Sincronizada con neoGI":"Solo en este equipo"}</span>
                    <span
                      className={`status ${solicitud.estado}`}
                    >
                      {textoEstado(solicitud.estado)}
                    </span>

                    <span className="request-type">
                      {textoTipo(
                        solicitud.tipoMovimiento
                      )}
                    </span>

                    {solicitud.urgente ? (
                      <span className="status urgent">
                        <AlertTriangle size={13} />
                        Urgente
                      </span>
                    ) : null}
                  </div>

                  <h3>{solicitud.detalle}</h3>

                  <p>
                    {solicitud.solicitante}
                    {" → "}
                    {solicitud.prestadora}
                  </p>
                </div>

                <ChevronRight
                  size={22}
                  className="request-chevron"
                />
              </div>

              <div className="request-meta">
                <span>
                  <CalendarDays size={15} />
                  {solicitud.fechaRetiro}
                </span>

                <span>
                  <Clock3 size={15} />
                  {solicitud.horaRetiro}
                </span>

                <span>
                  Recepción:{" "}
                  {solicitud.responsableRecepcion}
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
