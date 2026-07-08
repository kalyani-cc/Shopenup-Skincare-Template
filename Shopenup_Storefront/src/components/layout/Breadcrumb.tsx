import Link from "next/link";
import type { NavItem } from "@/config/navigation";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
};

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="breadcrumb" className="breadcrumb-style1">
      <div className="container">
        <ol className="breadcrumb justify-content-center">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            if (isLast || !item.href) {
              return (
                <li
                  key={item.label}
                  className="breadcrumb-item active text-dark"
                  aria-current="page"
                >
                  {item.label}
                </li>
              );
            }

            return (
              <li key={item.label} className="breadcrumb-item">
                <Link href={item.href} className="text-dark">
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

export type { BreadcrumbItem };
