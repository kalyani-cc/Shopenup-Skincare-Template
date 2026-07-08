import Link from "next/link";
import Image from "next/image";
import type { NavItem } from "@/config/navigation";
import { mainNavigation } from "@/config/navigation";
import HeaderActions from "./HeaderActions";
import PincodeInput from "./PincodeInput";
type HeaderProps = {
  transparent?: boolean;
  activePath?: string;
};

function isActive(href: string | undefined, activePath: string) {
  if (!href) return false;
  if (href === "/") return activePath === "/";
  return activePath === href || activePath.startsWith(`${href}/`);
}

function NavLink({
  item,
  activePath,
  className,
}: {
  item: NavItem;
  activePath: string;
  className?: string;
}) {
  const active = item.active ?? isActive(item.href, activePath);

  if (!item.href) {
    return <a className={className}>{item.label}</a>;
  }

  return (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

function DesktopNav({ items, activePath }: { items: NavItem[]; activePath: string }) {
  return (
    <ul className="main-nav justify-content-start">
      {items.map((item) => (
        <li
          key={item.label}
          className={[
            item.children?.length ? "has-submenu" : "",
            item.mega ? "position-static" : "",
            isActive(item.href, activePath) ? "active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <NavLink item={item} activePath={activePath} />
          {item.children?.length ? (
            <ul className={item.mega ? "submenu-nav-mega" : "submenu-nav"}>
              {item.children.map((child) => (
                <li key={child.label}>
                  {child.children?.length ? (
                    <>
                      <span className={item.mega ? "mega-title" : undefined}>
                        {child.label}
                      </span>
                      <ul>
                        {child.children.map((grandchild) => (
                          <li key={grandchild.label}>
                            <Link href={grandchild.href ?? "#"}>
                              {grandchild.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <Link href={child.href ?? "#"}>{child.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
      <li className="header-nav-pincode-item">
        <PincodeInput compact className="header-pincode-nav" />
      </li>
    </ul>
  );
}

export default function Header({ transparent = false, activePath = "/" }: HeaderProps) {
  return (
    <header
      className={[
        "header-area",
        "sticky-header",
        transparent ? "header-transparent" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="container">
        <div className="row align-items-center">
          <div className="col-5 col-sm-6 col-lg-3">
            <div className="header-logo">
              <Link href="/">
                <Image
                  className="logo-main"
                  src="/images/logo.webp"
                  alt="Brancy"
                  width={120}
                  height={40}
                  priority
                />
              </Link>
            </div>
          </div>
          <div className="col-lg-6 d-none d-lg-block">
            <div className="header-navigation">
              <DesktopNav items={mainNavigation} activePath={activePath} />
            </div>
          </div>
          <div className="col-7 col-sm-6 col-lg-3">
            <div className="header-action justify-content-end">
              <HeaderActions />
            </div>
          </div>        </div>
      </div>
    </header>
  );
}
