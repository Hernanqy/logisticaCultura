import { PageHeader } from "@/components/page-header";
import { ReportesPanel } from "@/components/reportes-panel";

export default function ReportesPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Reportes"
        subtitle="Información resumida para seguimiento y planificación."
      />

      <ReportesPanel />
    </main>
  );
}
