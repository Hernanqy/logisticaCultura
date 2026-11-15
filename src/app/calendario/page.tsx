import {
  CalendarClock,
  CalendarDays,
  CalendarRange,
} from "lucide-react";

import { ModuleCard } from "@/components/module-card";
import { PageHeader } from "@/components/page-header";

export default function CalendarioPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Calendario"
        subtitle="Elegí cuánto detalle necesitás ver."
      />

      <section className="section-grid three">
        <ModuleCard
          href="/calendario/diario"
          title="Hoy"
          description="Solo movimientos del día"
          icon={CalendarClock}
        />

        <ModuleCard
          href="/calendario/semanal"
          title="Semana"
          description="Planificación operativa"
          icon={CalendarDays}
        />

        <ModuleCard
          href="/calendario/anual"
          title="Año"
          description="Eventos y períodos de mayor demanda"
          icon={CalendarRange}
        />
      </section>
    </main>
  );
}
