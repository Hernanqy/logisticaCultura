import { PageHeader } from "@/components/page-header";
import { InventarioPanel } from "@/components/inventario-panel";

export default function EquipamientoPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Inventario y equipamiento"
        subtitle="Qué recursos existen, dónde están y cuántos están disponibles."
      />

      <InventarioPanel />
    </main>
  );
}
