"use client";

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
  ArrowLeftRight,
  CheckCircle2,
  Clock3,
  Package,
  Plus,
  RotateCcw,
  Truck,
  X,
} from "lucide-react";

import type {
  EstadoPrestamo,
  PrestamoDependencia,
} from "@/types/prestamos";

import type {
  RecursoInventario,
} from "@/types/inventario";

const STORAGE_KEY =
  "gi-logistica-prestamos";

const INVENTORY_KEY =
  "gi-logistica-inventario";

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
  estado: EstadoPrestamo
) {
  if (estado === "autorizado") return "Autorizado";
  if (estado === "retirado") return "En préstamo";
  if (estado === "devuelto") return "Devuelto";
  return "Solicitado";
}

function estaVencido(
  prestamo: PrestamoDependencia
) {
  if (prestamo.estado === "devuelto") {
    return false;
  }

  return (
    prestamo.fechaDevolucion <
    hoyISO()
  );
}

export function PrestamosPanel() {
  const [prestamos, setPrestamos] =
    useState<PrestamoDependencia[]>([]);

  const [inventario, setInventario] =
    useState<RecursoInventario[]>([]);

  const [
    mostrarFormulario,
    setMostrarFormulario,
  ] = useState(false);

  const [
    recursoSeleccionadoId,
    setRecursoSeleccionadoId,
  ] = useState("");

  const [elemento, setElemento] =
    useState("");

  const [cantidad, setCantidad] =
    useState(1);

  useEffect(() => {
    const datos =
      localStorage.getItem(STORAGE_KEY);

    setPrestamos(
      datos ? JSON.parse(datos) : []
    );

    const datosInventario =
      localStorage.getItem(INVENTORY_KEY);

    setInventario(
      datosInventario
        ? JSON.parse(datosInventario)
        : []
    );
  }, []);

  function comprometidos(
    recursoId: string
  ) {
    return prestamos
      .filter(
        (prestamo) =>
          prestamo.recursoId === recursoId &&
          (
            prestamo.estado === "autorizado" ||
            prestamo.estado === "retirado"
          )
      )
      .reduce(
        (total, prestamo) =>
          total + prestamo.cantidad,
        0
      );
  }

  function disponibles(
    recurso: RecursoInventario
  ) {
    return Math.max(
      0,
      recurso.cantidadTotal -
        comprometidos(recurso.id)
    );
  }

  const recursoSeleccionado =
    inventario.find(
      (recurso) =>
        recurso.id ===
        recursoSeleccionadoId
    );

  const disponiblesSeleccionado =
    recursoSeleccionado
      ? disponibles(recursoSeleccionado)
      : null;

  const activos = useMemo(
    () =>
      prestamos.filter(
        (item) =>
          item.estado === "retirado" ||
          item.estado === "autorizado"
      ),
    [prestamos]
  );

  const vencidos = useMemo(
    () =>
      prestamos.filter(
        (item) => estaVencido(item)
      ),
    [prestamos]
  );

  const devueltos = useMemo(
    () =>
      prestamos.filter(
        (item) =>
          item.estado === "devuelto"
      ),
    [prestamos]
  );

  function guardarLista(
    nuevos: PrestamoDependencia[]
  ) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nuevos)
    );

    setPrestamos(nuevos);
  }

  function seleccionarRecurso(
    id: string
  ) {
    setRecursoSeleccionadoId(id);

    const recurso =
      inventario.find(
        (item) =>
          item.id === id
      );

    if (recurso) {
      setElemento(recurso.nombre);
    }
  }

  function limpiarFormulario() {
    setRecursoSeleccionadoId("");
    setElemento("");
    setCantidad(1);
  }

  function crearPrestamo(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const form =
      new FormData(
        event.currentTarget
      );

    if (
      recursoSeleccionado &&
      cantidad >
        disponibles(
          recursoSeleccionado
        )
    ) {
      alert(
        `Solo hay ${disponibles(
          recursoSeleccionado
        )} unidades disponibles.`
      );

      return;
    }

    const nuevo: PrestamoDependencia = {
      id: crypto.randomUUID(),

      createdAt:
        new Date().toISOString(),

      recursoId:
        recursoSeleccionadoId ||
        undefined,

      elemento,

      cantidad,

      dependenciaPrestadora:
        recursoSeleccionado
          ?.dependencia ||
        String(
          form.get(
            "prestadora"
          ) ?? ""
        ),

      dependenciaSolicitante:
        String(
          form.get(
            "solicitante"
          ) ?? ""
        ),

      actividad:
        String(
          form.get(
            "actividad"
          ) ?? ""
        ),

      fechaRetiro:
        String(
          form.get(
            "fechaRetiro"
          ) ?? ""
        ),

      horaRetiro:
        String(
          form.get(
            "horaRetiro"
          ) ?? ""
        ),

      fechaDevolucion:
        String(
          form.get(
            "fechaDevolucion"
          ) ?? ""
        ),

      horaDevolucion:
        String(
          form.get(
            "horaDevolucion"
          ) ?? ""
        ),

      responsableEntrega:
        String(
          form.get(
            "responsableEntrega"
          ) ?? ""
        ),

      responsableRecepcion:
        String(
          form.get(
            "responsableRecepcion"
          ) ?? ""
        ),

      contacto:
        String(
          form.get(
            "contacto"
          ) ?? ""
        ),

      autoriza:
        String(
          form.get(
            "autoriza"
          ) ?? ""
        ),

      requiereLogistica:
        form.get(
          "requiereLogistica"
        ) === "on",

      observaciones:
        String(
          form.get(
            "observaciones"
          ) ?? ""
        ),

      estado: "solicitado",
    };

    guardarLista([
      nuevo,
      ...prestamos,
    ]);

    limpiarFormulario();

    setMostrarFormulario(false);
  }

  function cambiarEstado(
    id: string,
    estado: EstadoPrestamo
  ) {
    const prestamo =
      prestamos.find(
        (item) =>
          item.id === id
      );

    if (!prestamo) return;

    if (
      estado === "autorizado" &&
      prestamo.recursoId
    ) {
      const recurso =
        inventario.find(
          (item) =>
            item.id ===
            prestamo.recursoId
        );

      if (
        recurso &&
        prestamo.cantidad >
          disponibles(recurso)
      ) {
        alert(
          `No se puede autorizar. Solo quedan ${disponibles(
            recurso
          )} unidades disponibles de ${recurso.nombre}.`
        );

        return;
      }
    }

    const nuevos =
      prestamos.map(
        (item) => {
          if (
            item.id !== id
          ) {
            return item;
          }

          return {
            ...item,
            estado,

            autorizadoAt:
              estado === "autorizado"
                ? new Date().toISOString()
                : item.autorizadoAt,

            retiradoAt:
              estado === "retirado"
                ? new Date().toISOString()
                : item.retiradoAt,

            devueltoAt:
              estado === "devuelto"
                ? new Date().toISOString()
                : item.devueltoAt,
          };
        }
      );

    guardarLista(nuevos);
  }

  return (
    <>
      <section className="loan-summary">
        <div>
          <ArrowLeftRight size={20} />
          <span>Activos</span>
          <strong>{activos.length}</strong>
        </div>

        <div
          className={
            vencidos.length > 0
              ? "danger"
              : ""
          }
        >
          <AlertTriangle size={20} />
          <span>Vencidos</span>
          <strong>{vencidos.length}</strong>
        </div>

        <div>
          <CheckCircle2 size={20} />
          <span>Devueltos</span>
          <strong>{devueltos.length}</strong>
        </div>
      </section>

      <div className="loan-toolbar">
        <button
          type="button"
          className="button primary"
          onClick={() =>
            setMostrarFormulario(true)
          }
        >
          <Plus size={18} />
          Nuevo préstamo
        </button>
      </div>

      {prestamos.length === 0 ? (
        <section className="empty-state">
          <div className="empty-icon">
            <ArrowLeftRight size={30} />
          </div>

          <strong>
            No hay préstamos registrados
          </strong>

          <p>
            Registrá el primer movimiento entre dependencias.
          </p>

          <button
            type="button"
            className="button primary"
            onClick={() =>
              setMostrarFormulario(true)
            }
          >
            <Plus size={18} />
            Nuevo préstamo
          </button>
        </section>
      ) : (
        <section className="loans-list">
          {prestamos.map(
            (prestamo) => {
              const vencido =
                estaVencido(prestamo);

              return (
                <article
                  key={prestamo.id}
                  className={`loan-card ${
                    vencido
                      ? "overdue"
                      : ""
                  }`}
                >
                  <div className="loan-card-main">
                    <div className="loan-icon">
                      <Package size={22} />
                    </div>

                    <div className="loan-content">
                      <div className="loan-tags">
                        <span
                          className={`loan-status ${prestamo.estado}`}
                        >
                          {textoEstado(
                            prestamo.estado
                          )}
                        </span>

                        {vencido ? (
                          <span className="loan-overdue">
                            <AlertTriangle size={12} />
                            Vencido
                          </span>
                        ) : null}

                        {prestamo.requiereLogistica ? (
                          <span className="loan-logistics">
                            <Truck size={12} />
                            Logística
                          </span>
                        ) : null}
                      </div>

                      <h3>
                        {prestamo.cantidad}
                        {" × "}
                        {prestamo.elemento}
                      </h3>

                      <p>
                        {
                          prestamo.dependenciaPrestadora
                        }
                        {" → "}
                        {
                          prestamo.dependenciaSolicitante
                        }
                      </p>
                    </div>
                  </div>

                  <div className="loan-info-grid">
                    <div>
                      <span>ACTIVIDAD</span>
                      <strong>
                        {prestamo.actividad}
                      </strong>
                    </div>

                    <div>
                      <span>RETIRO</span>
                      <strong>
                        {prestamo.fechaRetiro}
                        {" · "}
                        {prestamo.horaRetiro}
                      </strong>
                    </div>

                    <div>
                      <span>DEVOLUCIÓN</span>
                      <strong>
                        {
                          prestamo.fechaDevolucion
                        }
                        {" · "}
                        {
                          prestamo.horaDevolucion
                        }
                      </strong>
                    </div>

                    <div>
                      <span>RECIBE</span>
                      <strong>
                        {
                          prestamo.responsableRecepcion
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="loan-actions">
                    {prestamo.estado ===
                    "solicitado" ? (
                      <button
                        type="button"
                        className="button primary"
                        onClick={() =>
                          cambiarEstado(
                            prestamo.id,
                            "autorizado"
                          )
                        }
                      >
                        <CheckCircle2 size={17} />
                        Autorizar
                      </button>
                    ) : null}

                    {prestamo.estado ===
                    "autorizado" ? (
                      <button
                        type="button"
                        className="button primary"
                        onClick={() =>
                          cambiarEstado(
                            prestamo.id,
                            "retirado"
                          )
                        }
                      >
                        <Truck size={17} />
                        Confirmar retiro
                      </button>
                    ) : null}

                    {prestamo.estado ===
                    "retirado" ? (
                      <button
                        type="button"
                        className="button primary"
                        onClick={() =>
                          cambiarEstado(
                            prestamo.id,
                            "devuelto"
                          )
                        }
                      >
                        <RotateCcw size={17} />
                        Confirmar devolución
                      </button>
                    ) : null}

                    {prestamo.estado ===
                    "devuelto" ? (
                      <span className="loan-closed">
                        <CheckCircle2 size={17} />
                        Movimiento cerrado
                      </span>
                    ) : null}
                  </div>
                </article>
              );
            }
          )}
        </section>
      )}

      {mostrarFormulario ? (
        <div className="loan-form-layer">
          <div className="loan-form-card">
            <header>
              <div>
                <span className="eyebrow">
                  PRÉSTAMO ENTRE DEPENDENCIAS
                </span>

                <h2>Nuevo préstamo</h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => {
                  limpiarFormulario();
                  setMostrarFormulario(false);
                }}
              >
                <X size={20} />
              </button>
            </header>

            <form
              onSubmit={crearPrestamo}
              className="loan-form"
            >
              <section>
                <h3>
                  <Package size={18} />
                  Recurso
                </h3>

                {inventario.length > 0 ? (
                  <label>
                    <span>
                      Seleccionar del inventario
                    </span>

                    <select
                      value={
                        recursoSeleccionadoId
                      }
                      onChange={(e) =>
                        seleccionarRecurso(
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        Carga manual
                      </option>

                      {inventario
                        .filter(
                          (recurso) =>
                            recurso.activo
                        )
                        .map(
                          (recurso) => (
                            <option
                              key={
                                recurso.id
                              }
                              value={
                                recurso.id
                              }
                            >
                              {
                                recurso.nombre
                              }
                              {" · "}
                              {
                                recurso.dependencia
                              }
                              {" · "}
                              {disponibles(
                                recurso
                              )}{" "}
                              disponibles
                            </option>
                          )
                        )}
                    </select>
                  </label>
                ) : null}

                <div className="form-grid">
                  <label>
                    <span>Elemento</span>

                    <input
                      value={elemento}
                      onChange={(e) =>
                        setElemento(
                          e.target.value
                        )
                      }
                      placeholder="Ej. Mesa plegable"
                      required
                    />
                  </label>

                  <label>
                    <span>Cantidad</span>

                    <input
                      value={cantidad}
                      onChange={(e) =>
                        setCantidad(
                          Number(
                            e.target.value
                          )
                        )
                      }
                      type="number"
                      min="1"
                      max={
                        disponiblesSeleccionado ??
                        undefined
                      }
                      required
                    />
                  </label>
                </div>

                {recursoSeleccionado ? (
                  <div className="inventory-selection-info">
                    <span>
                      Pertenece a:
                      {" "}
                      <strong>
                        {
                          recursoSeleccionado.dependencia
                        }
                      </strong>
                    </span>

                    <span>
                      Disponible:
                      {" "}
                      <strong>
                        {
                          disponiblesSeleccionado
                        }
                      </strong>
                    </span>
                  </div>
                ) : null}
              </section>

              <section>
                <h3>
                  <ArrowLeftRight size={18} />
                  Dependencias
                </h3>

                {!recursoSeleccionado ? (
                  <label>
                    <span>
                      Dependencia que presta
                    </span>

                    <input
                      name="prestadora"
                      placeholder="Ej. Museo Dámaso Arce"
                      required
                    />
                  </label>
                ) : null}

                <label>
                  <span>
                    Dependencia que recibe
                  </span>

                  <input
                    name="solicitante"
                    placeholder="Ej. Centro Cultural"
                    required
                  />
                </label>

                <label>
                  <span>
                    Actividad / motivo
                  </span>

                  <input
                    name="actividad"
                    placeholder="Ej. Muestra del sábado"
                    required
                  />
                </label>
              </section>

              <section>
                <h3>
                  <Clock3 size={18} />
                  Retiro y devolución
                </h3>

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
                    <span>Hora</span>

                    <input
                      name="horaRetiro"
                      type="time"
                      required
                    />
                  </label>

                  <label>
                    <span>
                      Fecha de devolución
                    </span>

                    <input
                      name="fechaDevolucion"
                      type="date"
                      required
                    />
                  </label>

                  <label>
                    <span>Hora</span>

                    <input
                      name="horaDevolucion"
                      type="time"
                      required
                    />
                  </label>
                </div>
              </section>

              <section>
                <h3>Responsables</h3>

                <div className="form-grid">
                  <label>
                    <span>
                      Responsable de entrega
                    </span>

                    <input
                      name="responsableEntrega"
                      required
                    />
                  </label>

                  <label>
                    <span>
                      Responsable de recepción
                    </span>

                    <input
                      name="responsableRecepcion"
                      required
                    />
                  </label>

                  <label>
                    <span>Teléfono</span>

                    <input
                      name="contacto"
                      required
                    />
                  </label>

                  <label>
                    <span>Quién autoriza</span>

                    <input
                      name="autoriza"
                      required
                    />
                  </label>
                </div>
              </section>

              <label className="loan-check">
                <input
                  type="checkbox"
                  name="requiereLogistica"
                />

                <div>
                  <strong>
                    Requiere intervención de Logística
                  </strong>

                  <span>
                    Marcar si requiere traslado,
                    carga o movimiento.
                  </span>
                </div>
              </label>

              <label>
                <span>Observaciones</span>

                <textarea
                  name="observaciones"
                  placeholder="Condiciones de uso, cuidado, indicaciones..."
                />
              </label>

              <div className="form-actions">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => {
                    limpiarFormulario();
                    setMostrarFormulario(false);
                  }}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="button primary"
                >
                  Registrar préstamo
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
