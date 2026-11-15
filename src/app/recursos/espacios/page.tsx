import { PageHeader } from "@/components/page-header";
import { EspaciosHorariosPanel } from "@/components/espacios-horarios-panel";

export default function EspaciosPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Espacios y horarios"
        subtitle="Estos datos permiten detectar automáticamente retiros y devoluciones fuera de horario."
      />

      <EspaciosHorariosPanel />
    </main>
  );
}
