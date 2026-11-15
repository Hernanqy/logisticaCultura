import {
  ArrowLeftRight,
  Boxes,
  Car,
  MapPinned,
} from "lucide-react";

import { ModuleCard } from "@/components/module-card";
import { PageHeader } from "@/components/page-header";

export default function RecursosPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Recursos"
        subtitle="Entrá solamente al recurso que necesitás consultar."
      />

      <section className="section-grid">
        <ModuleCard
          href="/recursos/vehiculos"
          title="Vehículos"
          description="Disponibilidad y estado"
          icon={Car}
        />

        <ModuleCard
          href="/recursos/equipamiento"
          title="Inventario"
          description="Mesas, sillas, sonido, tarimas y otros recursos"
          icon={Boxes}
        />

        <ModuleCard
          href="/recursos/prestamos"
          title="Préstamos"
          description="Movimientos entre dependencias"
          icon={ArrowLeftRight}
        />

        <ModuleCard
          href="/recursos/espacios"
          title="Espacios y horarios"
          description="Horarios habilitados"
          icon={MapPinned}
        />
      </section>
    </main>
  );
}
