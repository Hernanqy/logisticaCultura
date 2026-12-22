import { PedidosNeo } from "@/components/pedidos-neo";
import { PageHeader } from "@/components/page-header";
import { SolicitudesPanel } from "@/components/solicitudes-panel";

export default function SolicitudesPage() {
  return (
    <main className="section-page">
      <PageHeader
        title="Solicitudes"
        subtitle="Pedidos que requieren organización logística."
      />

      <PedidosNeo />
      <SolicitudesPanel />
    </main>
  );
}
