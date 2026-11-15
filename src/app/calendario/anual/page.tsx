import { CalendarioAnual } from "@/components/calendario-anual";
import { PageHeader } from "@/components/page-header";

export default function CalendarioAnualPage() {
  return (
    <main className="section-page annual-page">
      <PageHeader
        title="Calendario anual"
        subtitle="Anticipación de eventos, necesidades y períodos de mayor demanda logística."
      />

      <CalendarioAnual />
    </main>
  );
}
