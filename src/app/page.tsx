import {
  BarChart3,
  Boxes,
  CalendarDays,
  ClipboardList,
  Truck,
} from "lucide-react";

import { ModuleCard } from "@/components/module-card";

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-wrap">
        <header className="home-header">
          <div className="brand-mark">LC</div>

          <div>
            <span className="eyebrow">CULTURA · OLAVARRÍA</span>
            <h1>Logística</h1>
            <p>Organización simple de movimientos, recursos y tareas.</p>
          </div>
        </header>

        <section className="today-summary">
          <div>
            <span>HOY</span>
            <strong>Operativo diario</strong>
          </div>

          <p>
            Ingresá solamente a lo que necesitás resolver.
          </p>
        </section>

        <section className="home-grid">
          <ModuleCard
            href="/operativo"
            title="Operativo de hoy"
            description="Retiros, entregas y devoluciones"
            icon={Truck}
          />

          <ModuleCard
            href="/solicitudes"
            title="Solicitudes"
            description="Ingresos y movimientos pendientes"
            icon={ClipboardList}
          />

          <ModuleCard
            href="/calendario"
            title="Calendario"
            description="Planificación diaria, semanal y anual"
            icon={CalendarDays}
          />

          <ModuleCard
            href="/recursos"
            title="Recursos"
            description="Vehículos, equipos y espacios"
            icon={Boxes}
          />

          <ModuleCard
            href="/reportes"
            title="Reportes"
            description="Resumen de actividad"
            icon={BarChart3}
          />
        </section>
      </section>
    </main>
  );
}
