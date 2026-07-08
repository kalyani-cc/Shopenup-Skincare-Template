"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function restoreBodyScroll() {
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
  document.body.classList.remove("modal-open");

  document
    .querySelectorAll(".offcanvas-backdrop, .modal-backdrop")
    .forEach((el) => el.remove());

  const bootstrap = (
    window as Window & {
      bootstrap?: {
        Offcanvas?: {
          getInstance: (el: Element) => { hide: () => void } | null;
        };
        Modal?: {
          getInstance: (el: Element) => { hide: () => void } | null;
        };
      };
    }
  ).bootstrap;

  document.querySelectorAll(".offcanvas.show").forEach((el) => {
    bootstrap?.Offcanvas?.getInstance(el)?.hide();
    el.classList.remove("show");
    el.setAttribute("aria-hidden", "true");
    el.removeAttribute("aria-modal");
  });

  document.querySelectorAll(".modal.show").forEach((el) => {
    bootstrap?.Modal?.getInstance(el)?.hide();
    el.classList.remove("show");
    el.setAttribute("aria-hidden", "true");
    el.style.display = "";
  });
}

export default function NavigationCleanup() {
  const pathname = usePathname();

  useEffect(() => {
    restoreBodyScroll();
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 992px)");

    const closeMobileMenuOnDesktop = () => {
      if (!desktopQuery.matches) return;

      const menu = document.getElementById("AsideOffcanvasMenu");
      if (!menu?.classList.contains("show")) return;

      const bootstrap = (
        window as Window & {
          bootstrap?: {
            Offcanvas?: {
              getInstance: (el: Element) => { hide: () => void } | null;
            };
          };
        }
      ).bootstrap;

      bootstrap?.Offcanvas?.getInstance(menu)?.hide();
      restoreBodyScroll();
    };

    closeMobileMenuOnDesktop();
    desktopQuery.addEventListener("change", closeMobileMenuOnDesktop);
    window.addEventListener("resize", closeMobileMenuOnDesktop);

    return () => {
      desktopQuery.removeEventListener("change", closeMobileMenuOnDesktop);
      window.removeEventListener("resize", closeMobileMenuOnDesktop);
    };
  }, []);

  return null;
}
