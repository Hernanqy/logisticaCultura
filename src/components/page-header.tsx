import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="page-header">
      <Link href="/" className="back-button">
        <ArrowLeft size={20} />
      </Link>

      <div>
        <span className="eyebrow">LOGÍSTICA · CULTURA</span>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
    </header>
  );
}
