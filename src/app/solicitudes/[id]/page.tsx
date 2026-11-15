"use client";

import Link from "next/link";
import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Car,
  CheckCircle2,
  CircleHelp,
  Clock3,
  FileText,
  Settings,
  Truck,
  UserRound,
} from "lucide-react";

import type {
  SolicitudLogistica,
} from "@/types/logistica";

import {
  ESPACIOS_INICIALES,
  type EspacioHorario,
} from "@/types/espacios";

import {
  VEHICULOS_INICIALES,
  type VehiculoLogistica,
} from "@/types/vehiculos";

import {
  validarHorario,
} from "@/lib/validar-horario";

import {
  validarVehiculo,
} from "@/lib/validar-vehiculo";

const STORAGE_KEY =
  "gi-logistica-solicitudes";

const SPACES_KEY =
  "gi-logistica-espacios";

const VEHICLES_KEY =
  "gi-logistica-vehiculos";

export default function SolicitudDetallePage() {
  const params =
    useParams<{ id: string }>();

  const router = useRouter();

  const [solicitud, setSolicitud] =
    useState<SolicitudLogistica | null>(
      null
    );

  const [solicitudes, setSolicitudes] =
    useState<SolicitudLogistica[]>([]);

  const [espacios, setEspacios] =
    useState<EspacioHorario[]>([]);

  const [vehiculos, setVehiculos] =
    useState<VehiculoLogistica[]>([]);

  const [vehiculoId, setVehiculoId] =
    useState("");

  const [
    personalAsignado,
    setPersonalAsignado,
  ] = useState("");

  const [
    observacionesValidacion,
    setObservacionesValidacion,
  ] = useState("");

  useEffect(() => {
    const datos = JSON.parse(
      localStorage.getItem(
        STORAGE_KEY
      ) ?? "[]"
    ) as SolicitudLogistica[];

    setSolicitudes(datos);

    const encontrada = datos.find(
      (item) =>
        item.id === params.id
    );

    if (encontrada) {
      setSolicitud(encontrada);

      setVehiculoId(
        encontrada.vehiculoId ?? ""
      );

      setPersonalAsignado(
        encontrada.personalAsignado ??
          ""
      );

      setObservacionesValidacion(
        encontrada
          .observacionesValidacion ??
          ""
      );
    }

    const datosEspacios =
      localStorage.getItem(
        SPACES_KEY
      );

    setEspacios(
      datosEspacios
        ? JSON.parse(datosEspacios)
        : ESPACIOS_INICIALES
    );

    const datosVehiculos =
      localStorage.getItem(
        VEHICLES_KEY
      );

    setVehiculos(
      datosVehiculos
        ? JSON.parse(datosVehiculos)
        : VEHICULOS_INICIALES
    );
  }, [params.id]);

  const validacionRetiro =
    useMemo(() => {
      if (!solicitud) return null;

      return validarHorario(
        espacios,
        solicitud.prestadora,
        solicitud.fechaRetiro,
        solicitud.horaRetiro
      );
    }, [espacios, solicitud]);

  const validacionDevolucion =
    useMemo(() => {
      if (!solicitud) return null;

      return validarHorario(
        espacios,
        solicitud.prestadora,
        solicitud.fechaDevolucion,
        solicitud.horaDevolucion
      );
    }, [espacios, solicitud]);

  const validacionVehiculo =
    useMemo(() => {
      if (!solicitud) return null;

      return validarVehiculo({
        vehiculos,
        solicitudes,
        solicitudActualId:
          solicitud.id,
        vehiculoId,
        fechaRetiro:
          solicitud.fechaRetiro,
        horaRetiro:
          solicitud.horaRetiro,
        fechaDevolucion:
          solicitud.fechaDevolucion,
        horaDevolucion:
          solicitud.horaDevolucion,
      });
    }, [
      solicitud,
      solicitudes,
      vehiculos,
      vehiculoId,
    ]);

  const conflictoHorario =
    validacionRetiro?.estado ===
      "fuera" ||
    validacionDevolucion?.estado ===
      "fuera";

  const conflictoVehiculo =
    validacionVehiculo?.estado ===
      "conflicto";

  function actualizar(
    cambios: Partial<SolicitudLogistica>
  ) {
    if (!solicitud) return;

    const actualizada = {
      ...solicitud,
      ...cambios,
    };

    const nuevas = solicitudes.map(
      (item) =>
        item.id === solicitud.id
          ? actualizada
          : item
    );

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nuevas)
    );

    setSolicitudes(nuevas);
    setSolicitud(actualizada);
  }

  function aprobar() {
    if (!solicitud) return;

    if (!personalAsignado.trim()) {
      alert(
        "Indicá quién realizará el movimiento."
      );
      return;
    }

    if (conflictoVehiculo) {
      alert(
        "El vehículo elegido no está disponible. Seleccioná otro o modificá su estado/reserva."
      );
      return;
    }

    if (
      conflictoHorario &&
      !observacionesValidacion.trim()
    ) {
      alert(
        "Existe un horario fuera de rango. Indicá cómo se resolverá."
      );
      return;
    }

    const vehiculoSeleccionado =
      vehiculos.find(
        (item) =>
          item.id === vehiculoId
      );

    actualizar({
      vehiculoId:
        vehiculoSeleccionado?.id,
      vehiculo:
        vehiculoSeleccionado?.nombre ??
        "",
      personalAsignado:
        personalAsignado.trim(),
      observacionesValidacion:
        observacionesValidacion.trim(),
      estado: "aprobada",
      aprobadoAt:
        new Date().toISOString(),
    });

    router.push(
      `/ordenes/${solicitud.id}`
    );
  }

  if (!solicitud) {
    return (
      <main className="section-page">
        <p>Cargando solicitud...</p>
      </main>
    );
  }

  return (
    <main className="section-page narrow">
      <header className="detail-header">
        <Link
          href="/solicitudes"
          className="back-button"
        >
          <ArrowLeft size={20} />
        </Link>

        <div>
          <span className="eyebrow">
            SOLICITUD LOGÍSTICA
          </span>

          <h1>Validar solicitud</h1>

          <p>
            Revisá horario, personal y
            vehículo antes de aprobar.
          </p>
        </div>
      </header>

      {solicitud.urgente ? (
        <div className="detail-alert urgent">
          <AlertTriangle size={21} />

          <div>
            <strong>
              Solicitud urgente
            </strong>

            <span>
              Puede modificar la
              planificación semanal.
            </span>
          </div>
        </div>
      ) : null}


      <section className="detail-card">
        <h2>Movimiento</h2>

        <div className="detail-pair">
          <div>
            <span>Solicita</span>
            <strong>
              {solicitud.solicitante}
            </strong>
          </div>

          <div>
            <span>Entrega / presta</span>
            <strong>
              {solicitud.prestadora}
            </strong>
          </div>
        </div>

        <div className="detail-block">
          <span>Qué se traslada</span>
          <strong>
            {solicitud.detalle}
          </strong>
        </div>

        <div className="detail-block">
          <span>Motivo</span>
          <strong>
            {solicitud.motivo}
          </strong>
        </div>
      </section>


      <section className="detail-card">
        <h2>
          <Clock3 size={19} />
          Control de horarios
        </h2>

        <div
          className={`schedule-check ${validacionRetiro?.estado ?? "sin_datos"}`}
        >
          {validacionRetiro?.estado ===
          "ok" ? (
            <CheckCircle2 size={20} />
          ) : validacionRetiro?.estado ===
            "fuera" ? (
            <AlertTriangle size={20} />
          ) : (
            <CircleHelp size={20} />
          )}

          <div>
            <strong>
              Retiro ·{" "}
              {solicitud.fechaRetiro}
              {" · "}
              {solicitud.horaRetiro}
            </strong>

            <span>
              {validacionRetiro?.mensaje}
            </span>
          </div>
        </div>

        <div
          className={`schedule-check ${validacionDevolucion?.estado ?? "sin_datos"}`}
        >
          {validacionDevolucion?.estado ===
          "ok" ? (
            <CheckCircle2 size={20} />
          ) : validacionDevolucion?.estado ===
            "fuera" ? (
            <AlertTriangle size={20} />
          ) : (
            <CircleHelp size={20} />
          )}

          <div>
            <strong>
              Devolución ·{" "}
              {solicitud.fechaDevolucion}
              {" · "}
              {solicitud.horaDevolucion}
            </strong>

            <span>
              {
                validacionDevolucion?.mensaje
              }
            </span>
          </div>
        </div>

        {validacionRetiro?.estado ===
          "sin_datos" ||
        validacionDevolucion?.estado ===
          "sin_datos" ? (
          <Link
            href="/recursos/espacios"
            className="inline-settings-link"
          >
            <Settings size={16} />
            Completar horarios
          </Link>
        ) : null}
      </section>


      <section className="detail-card validation-card">
        <h2>
          <UserRound size={19} />
          Asignación
        </h2>

        <label>
          <span>
            Personal asignado
          </span>

          <input
            value={personalAsignado}
            onChange={(e) =>
              setPersonalAsignado(
                e.target.value
              )
            }
            placeholder="Ej. Carlos, Alejandro y Mono"
          />
        </label>

        <label>
          <span>
            Vehículo
          </span>

          <select
            value={vehiculoId}
            onChange={(e) =>
              setVehiculoId(
                e.target.value
              )
            }
          >
            <option value="">
              No asignar vehículo
            </option>

            {vehiculos
              .filter(
                (item) => item.activo
              )
              .map((vehiculo) => (
                <option
                  key={vehiculo.id}
                  value={vehiculo.id}
                >
                  {vehiculo.nombre}
                  {vehiculo.patente
                    ? ` · ${vehiculo.patente}`
                    : ""}
                  {vehiculo.estado !==
                  "disponible"
                    ? ` · ${vehiculo.estado}`
                    : ""}
                </option>
              ))}
          </select>
        </label>

        <div
          className={`vehicle-check ${validacionVehiculo?.estado ?? "sin_datos"}`}
        >
          {validacionVehiculo?.estado ===
          "ok" ? (
            <CheckCircle2 size={20} />
          ) : validacionVehiculo?.estado ===
            "conflicto" ? (
            <AlertTriangle size={20} />
          ) : (
            <Car size={20} />
          )}

          <div>
            <strong>
              Disponibilidad del vehículo
            </strong>

            <span>
              {
                validacionVehiculo?.mensaje
              }
            </span>
          </div>
        </div>

        {vehiculos.length === 0 ? (
          <Link
            href="/recursos/vehiculos"
            className="inline-settings-link"
          >
            <Settings size={16} />
            Cargar vehículos
          </Link>
        ) : null}

        <label>
          <span>
            Observaciones de coordinación
          </span>

          <textarea
            value={
              observacionesValidacion
            }
            onChange={(e) =>
              setObservacionesValidacion(
                e.target.value
              )
            }
            placeholder={
              conflictoHorario
                ? "Hay un conflicto horario. Indicá cómo se resolverá..."
                : "Indicaciones particulares..."
            }
          />
        </label>
      </section>


      <div className="detail-actions">
        <Link
          href="/solicitudes"
          className="button secondary"
        >
          Volver
        </Link>

        {solicitud.estado ===
        "aprobada" ? (
          <Link
            href={`/ordenes/${solicitud.id}`}
            className="button primary"
          >
            <FileText size={19} />
            Ver orden
          </Link>
        ) : (
          <button
            type="button"
            className="button primary"
            onClick={aprobar}
          >
            <Truck size={19} />
            Aprobar y emitir orden
          </button>
        )}
      </div>
    </main>
  );
}
