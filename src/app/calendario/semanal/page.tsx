import { PageHeader } from "@/components/page-header";
import { CalendarioSemanal } from "@/components/calendario-semanal";

export default function CalendarioSemanalPage() {
  return (
    <main className="calendar-page">
      <PageHeader
        title="Semana logística"
        subtitle="Movimientos, retiros y devoluciones organizados por día."
      />

      <CalendarioSemanal />
    </main>
  );
}
