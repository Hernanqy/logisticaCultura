import {
  BarChart3,
  CalendarDays,
  Gauge,
} from "lucide-react";

import { ModuleCard } from "@/components/module-card";
import { PageHeader } from "@/components/page-header";

export default function ReportesPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Reportes"
        subtitle="Información para revisar cuando haga falta."
      />

      <section className="section-grid three">
        <ModuleCard href="#" title="Semana" icon={CalendarDays} />
        <ModuleCard href="#" title="Mes" icon={BarChart3} />
        <ModuleCard href="#" title="Indicadores" icon={Gauge} />
      </section>
    </main>
  );
}
