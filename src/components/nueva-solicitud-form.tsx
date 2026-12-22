"use client";
import {useSolicitudes} from "@/lib/solicitudes";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarDays,
  Clock3,
  Save,
  UserRound,
} from "lucide-react";

import type {
  SolicitudLogistica,
  TipoMovimiento,
} from "@/types/logistica";

const STORAGE_KEY = "gi-logistica-solicitudes";

export function NuevaSolicitudForm() {
  const router = useRouter();

  const [tipoMovimiento, setTipoMovimiento] =
    useState<TipoMovimiento>("mediano");

  const [urgente, setUrgente] =
    useState(false);

  const {guardar,uid,ocupado,cargando}=useSolicitudes();
  const [clave]=useState(()=>crypto.randomUUID());
  const [creada]=useState(()=>new Date().toISOString());
  async function guardarSolicitud(
    formData: FormData
  ) {
    const solicitud: SolicitudLogistica = {
      id: clave,
      createdAt: creada,

      solicitante:
        String(formData.get("solicitante") ?? ""),

      prestadora:
        String(formData.get("prestadora") ?? ""),

      detalle:
        String(formData.get("detalle") ?? ""),

      motivo:
        String(formData.get("motivo") ?? ""),

      fechaRetiro:
        String(formData.get("fechaRetiro") ?? ""),

      horaRetiro:
        String(formData.get("horaRetiro") ?? ""),

      fechaDevolucion:
        String(formData.get("fechaDevolucion") ?? ""),

      horaDevolucion:
        String(formData.get("horaDevolucion") ?? ""),

      responsableEntrega:
        String(formData.get("responsableEntrega") ?? ""),

      responsableRecepcion:
        String(formData.get("responsableRecepcion") ?? ""),

      contacto:
        String(formData.get("contacto") ?? ""),

      tipoMovimiento,

      urgente,

      observaciones:
        String(formData.get("observaciones") ?? ""),

      estado: "pendiente",
    };

    if(!uid&&!confirm("Sin sesión de GI. ¿Guardar solo en este equipo? Luego podrás sincronizar desde Solicitudes."))return;
    if(!await guardar(solicitud))return;
    router.push("/solicitudes");
  }

  return (
    <form
      onSubmit={e=>{e.preventDefault();void guardarSolicitud(new FormData(e.currentTarget))}}
      className="request-form"
    >
      <p role="status">{cargando?"Comprobando sesión…":uid?"La solicitud se guardará en tu cuenta de GI y aparecerá en NEO.":"Sin sesión de GI. Solo se guardará en este equipo."}</p>
      <section className="form-section">
        <div className="form-section-title">
          <ArrowLeftRight size={21} />
          <div>
            <strong>Movimiento</strong>
            <span>
              ¿De dónde sale y a dónde va?
            </span>
          </div>
        </div>

        <div className="form-grid">
          <label>
            <span>Dependencia solicitante</span>
            <input
              name="solicitante"
              placeholder="Ej. Centro Cultural"
              required
            />
          </label>

          <label>
            <span>Dependencia prestadora</span>
            <input
              name="prestadora"
              placeholder="Ej. Museo Dámaso Arce"
              required
            />
          </label>
        </div>

        <label>
          <span>¿Qué se necesita trasladar?</span>
          <textarea
            name="detalle"
            placeholder="Ej. 10 mesas y 40 sillas"
            required
          />
        </label>

        <label>
          <span>Motivo / actividad</span>
          <input
            name="motivo"
            placeholder="Ej. Evento del sábado"
            required
          />
        </label>
      </section>


      <section className="form-section">
        <div className="form-section-title">
          <CalendarDays size={21} />
          <div>
            <strong>Fechas y horarios</strong>
            <span>
              Retiro y devolución
            </span>
          </div>
        </div>

        <div className="form-grid">
          <label>
            <span>Fecha de retiro</span>
            <input
              name="fechaRetiro"
              type="date"
              required
            />
          </label>

          <label>
            <span>Hora de retiro</span>
            <input
              name="horaRetiro"
              type="time"
              required
            />
          </label>

          <label>
            <span>Fecha de devolución</span>
            <input
              name="fechaDevolucion"
              type="date"
              required
            />
          </label>

          <label>
            <span>Hora de devolución</span>
            <input
              name="horaDevolucion"
              type="time"
              required
            />
          </label>
        </div>
      </section>


      <section className="form-section">
        <div className="form-section-title">
          <UserRound size={21} />
          <div>
            <strong>Responsables</strong>
            <span>
              Evita entregas sin referente
            </span>
          </div>
        </div>

        <div className="form-grid">
          <label>
            <span>Responsable de entrega</span>
            <input
              name="responsableEntrega"
              required
            />
          </label>

          <label>
            <span>Responsable de recepción</span>
            <input
              name="responsableRecepcion"
              required
            />
          </label>
        </div>

        <label>
          <span>Teléfono de contacto</span>
          <input
            name="contacto"
            type="tel"
            placeholder="Ej. 2284..."
            required
          />
        </label>
      </section>


      <section className="form-section">
        <div className="form-section-title">
          <Clock3 size={21} />
          <div>
            <strong>Clasificación</strong>
            <span>
              Define si Logística debe intervenir
            </span>
          </div>
        </div>

        <div className="movement-selector">
          <button
            type="button"
            className={
              tipoMovimiento === "menor"
                ? "movement-option active"
                : "movement-option"
            }
            onClick={() =>
              setTipoMovimiento("menor")
            }
          >
            Menor
            <small>
              Insumos o movimientos simples
            </small>
          </button>

          <button
            type="button"
            className={
              tipoMovimiento === "mediano"
                ? "movement-option active"
                : "movement-option"
            }
            onClick={() =>
              setTipoMovimiento("mediano")
            }
          >
            Mediano
            <small>
              Requiere vehículo o personal
            </small>
          </button>

          <button
            type="button"
            className={
              tipoMovimiento === "grande"
                ? "movement-option active"
                : "movement-option"
            }
            onClick={() =>
              setTipoMovimiento("grande")
            }
          >
            Grande
            <small>
              Montaje, tarimas, sonido, etc.
            </small>
          </button>
        </div>

        {tipoMovimiento === "menor" ? (
          <div className="form-warning">
            <AlertTriangle size={20} />
            <div>
              <strong>
                Revisar intervención de Logística
              </strong>
              <span>
                Los movimientos menores deberían
                resolverse desde el área solicitante
                salvo una excepción justificada.
              </span>
            </div>
          </div>
        ) : null}

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={urgente}
            onChange={(e) =>
              setUrgente(e.target.checked)
            }
          />

          <span>
            Marcar como solicitud urgente
          </span>
        </label>

        {urgente ? (
          <div className="urgent-warning">
            <AlertTriangle size={20} />
            La urgencia deberá justificarse
            al momento de validarla.
          </div>
        ) : null}

        <label>
          <span>Observaciones</span>
          <textarea
            name="observaciones"
            placeholder="Información adicional..."
          />
        </label>
      </section>


      <div className="form-actions">
        <button
          type="button"
          className="button secondary"
          onClick={() => router.back()}
        >
          Cancelar
        </button>

        <button
          type="submit" disabled={ocupado||cargando}
          className="button primary"
        >
          <Save size={19} />
          Guardar solicitud
        </button>
      </div>
    </form>
  );
}
