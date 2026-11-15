import { ArrowLeftRight, ClipboardList } from "lucide-react";
import { ModuleCard } from "@/components/module-card";
import { PageHeader } from "@/components/page-header";

export default function PrestamosPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Préstamos entre dependencias"
        subtitle="Retiro, traslado, entrega y devolución."
      />

      <section className="section-grid">
        <ModuleCard href="#" title="Nuevo movimiento" icon={ArrowLeftRight} />
        <ModuleCard href="#" title="Movimientos activos" icon={ClipboardList} />
      </section>
    </main>
  );
}
