import { PageHeader } from "@/components/page-header";
import { VehiculosPanel } from "@/components/vehiculos-panel";

export default function VehiculosPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Vehículos"
        subtitle="Disponibilidad operativa de la flota de Cultura."
      />

      <VehiculosPanel />
    </main>
  );
}
