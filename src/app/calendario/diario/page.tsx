import { PageHeader } from "@/components/page-header";

export default function CalendarioDiarioPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Operativo diario"
        subtitle="Esta vista se completará con los movimientos del día."
      />

      <section className="placeholder-card">
        <strong>Vista diaria</strong>
        <p>
          Próxima etapa: tareas del día,
          horarios y confirmación de retiros
          y entregas.
        </p>
      </section>
    </main>
  );
}
