import { PedidosNeo } from "@/components/pedidos-neo";
import { PageHeader } from "@/components/page-header";
import { OperativoHoy } from "@/components/operativo-hoy";

export default function OperativoPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Operativo de hoy"
        subtitle="Solo lo que necesita atención durante la jornada."
      />

      <PedidosNeo hoy />
      <OperativoHoy />
    </main>
  );
}
