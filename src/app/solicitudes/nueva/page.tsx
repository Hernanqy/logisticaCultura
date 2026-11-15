import { PageHeader } from "@/components/page-header";
import { NuevaSolicitudForm } from "@/components/nueva-solicitud-form";

export default function NuevaSolicitudPage() {
  return (
    <main className="section-page narrow">
      <PageHeader
        title="Nueva solicitud"
        subtitle="Registrá solamente la información necesaria para organizar el movimiento."
      />

      <NuevaSolicitudForm />
    </main>
  );
}
