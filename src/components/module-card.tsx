import Link from "next/link";
import type { LucideIcon } from "lucide-react";

type Props = {
  href: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  badge?: string;
};

export function ModuleCard({
  href,
  title,
  description,
  icon: Icon,
  badge,
}: Props) {
  return (
    <Link href={href} className="module-card">
      <div className="module-icon">
        <Icon size={32} strokeWidth={1.8} />
      </div>

      <div className="module-content">
        <strong>{title}</strong>
        {description ? <span>{description}</span> : null}
      </div>

      {badge ? <span className="module-badge">{badge}</span> : null}
    </Link>
  );
}
