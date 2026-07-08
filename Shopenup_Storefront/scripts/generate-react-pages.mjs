import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import * as cheerio from "cheerio";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const FRONTEND = path.join(ROOT, "..", "Frontend");
const COMPONENTS_DIR = path.join(ROOT, "src", "components", "pages");
const APP_DIR = path.join(ROOT, "src", "app");

const ROUTE_MAP = {
  "index.html": "",
  "index-two.html": "index-two",
  "about-us.html": "about-us",
  "account-login.html": "account-login",
  "blog-details.html": "blog-details",
  "blog-left-sidebar.html": "blog-left-sidebar",
  "blog-right-sidebar.html": "blog-right-sidebar",
  "blog.html": "blog",
  "contact.html": "contact",
  "faq.html": "faq",
  "my-account.html": "my-account",
  "page-not-found.html": "page-not-found",
  "product-cart.html": "product-cart",
  "product-checkout.html": "product-checkout",
  "product-compare.html": "product-compare",
  "product-details-affiliate.html": "product-details-affiliate",
  "product-details-group.html": "product-details-group",
  "product-details-normal.html": "product-details-normal",
  "product-details.html": "product-details",
  "product-four-columns.html": "product-four-columns",
  "product-left-sidebar.html": "product-left-sidebar",
  "product-right-sidebar.html": "product-right-sidebar",
  "product-wishlist.html": "product-wishlist",
  "product.html": "product",
};

const SKIP_FILES = new Set(["product-compare.html"]);

const ATTR_MAP = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  autocomplete: "autoComplete",
  colspan: "colSpan",
  rowspan: "rowSpan",
  crossorigin: "crossOrigin",
  enctype: "encType",
  formaction: "formAction",
  srcset: "srcSet",
  usemap: "useMap",
};

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function toPascalCase(slug) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function transformHref(href) {
  if (!href || href === "." || href === "./") return "/";
  if (href.startsWith("http")) return href;
  if (ROUTE_MAP[href] !== undefined) {
    const route = ROUTE_MAP[href];
    return route === "" ? "/" : `/${route}`;
  }
  if (href.endsWith(".html")) return `/${href.replace(".html", "")}`;
  return href;
}

function escapeJsx(text) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$/g, "\\$")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
}

const NUMERIC_ATTRS = new Set(["colSpan", "rowSpan", "tabIndex"]);

function formatAttrs(attribs, options = {}) {
  const parts = [];

  for (const [key, value] of Object.entries(attribs)) {
    if (options.skipHref && key === "href") continue;
    if (!value || value === "undefined" || value === "null") continue;
    if (key === "src" && value?.startsWith("data:")) continue;
    if (key === "style" || key === "target" || key === "rel") continue;
    if (key.startsWith("on")) continue;
    if (key.startsWith("xmlns") || key.includes(":")) continue;
    const jsxKey = ATTR_MAP[key] ?? key;
    if (NUMERIC_ATTRS.has(jsxKey) && /^\d+$/.test(String(value))) {
      parts.push(`${jsxKey}={${value}}`);
    } else {
      parts.push(`${jsxKey}="${String(value).replace(/"/g, '\\"')}"`);
    }
  }

  if (attribs["data-bg-img"]) {
    const bg = attribs["data-bg-img"].replace(/^assets\/images/, "/images");
    parts.push(`style={{ backgroundImage: "url(${bg})" }}`);
  }

  return parts.length ? " " + parts.join(" ") : "";
}

function cleanJsx(jsx) {
  return jsx
    .replace(/\sstyle="[^"]*"/g, "")
    .replace(/\sstyle='[^']*'/g, "")
    .replace(/\sonclick="[^"]*"/g, "")
    .replace(/\sonchange="[^"]*"/g, "");
}

function nodeToJsx($, node) {
  if (node.type === "text") {
    const text = node.data.replace(/\s+/g, " ");
    if (!text.trim()) return "";
    return escapeJsx(text);
  }

  if (node.type !== "tag") return "";

  const tag = node.name;
  const attribs = { ...node.attribs };

  if (tag === "script" || tag === "style") return "";

  if (tag === "img") {
    const src = attribs.src?.startsWith("data:")
      ? "/images/modal-product.webp"
      : attribs.src;
    const alt = attribs.alt ?? "";
    return `<Image src="${src ?? "/images/modal-product.webp"}" alt="${alt}" width={200} height={200} />`;
  }

  const children = $(node)
    .contents()
    .toArray()
    .map((child) => nodeToJsx($, child))
    .join("");

  if (tag === "a") {
    const href = attribs.href;
    const attrs = formatAttrs({ ...attribs, href: undefined }, { skipHref: true });

    if (!href || href === "null" || href === "#") {
      return `<span${attrs}>${children}</span>`;
    }

    const resolved = transformHref(href);
    const isExternal = resolved.startsWith("http");

    if (isExternal) {
      const externalAttrs = formatAttrs(
        { ...attribs, href: undefined, target: undefined, rel: undefined },
        { skipHref: true },
      );
      return `<a href="${resolved}" target="_blank" rel="noopener noreferrer"${externalAttrs}>${children}</a>`;
    }

    return `<Link href="${resolved}"${attrs}>${children}</Link>`;
  }

  const attrs = formatAttrs(attribs);

  if (VOID_TAGS.has(tag)) {
    return `<${tag}${attrs} />`;
  }

  return `<${tag}${attrs}>${children}</${tag}>`;
}

function extractBreadcrumb($) {
  const items = [];
  $(".breadcrumb-style1 .breadcrumb-item").each((_, el) => {
    const $el = $(el);
    const link = $el.find("a").first();
    if (link.length) {
      items.push({
        label: link.text().trim(),
        href: transformHref(link.attr("href")),
      });
    } else {
      items.push({ label: $el.text().trim() });
    }
  });
  return items;
}

function extractMainJsx($) {
  const main = $("main.main-content").first();
  if (!main.length) return "<section className=\"section-space\"><div className=\"container\"><p>Content</p></div></section>";

  const sections = [];
  main.children().each((_, child) => {
    if ($(child).is("nav.breadcrumb-style1")) return;
    sections.push(nodeToJsx($, child));
  });

  return cleanJsx(sections.join("\n      "));
}

function generateComponent(slug, mainJsx) {
  const name = `${toPascalCase(slug)}Content`;
  return `import Image from "next/image";
import Link from "next/link";

export default function ${name}() {
  return (
    <>
      ${mainJsx}
    </>
  );
}
`;
}

function generatePage(slug, componentName, breadcrumb, title) {
  const route = slug === "index" ? "/" : `/${slug}`;
  const pageName = slug === "index" ? "HomePage" : `${toPascalCase(slug)}Page`;
  const transparentProp = slug === "index" ? " headerTransparent" : "";
  const breadcrumbBlock = breadcrumb.length
    ? `      <Breadcrumb items={${JSON.stringify(breadcrumb)}} />\n`
    : "";

  return `import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ${componentName} from "@/components/pages/${componentName}";

export const metadata: Metadata = {
  title: ${JSON.stringify(title)},
};

export default function ${pageName}() {
  return (
    <SiteLayout activePath="${route}"${transparentProp}>
${breadcrumbBlock}      <${componentName} />
    </SiteLayout>
  );
}
`;
}

function main() {
  fs.mkdirSync(COMPONENTS_DIR, { recursive: true });

  for (const [htmlFile, route] of Object.entries(ROUTE_MAP)) {
    if (SKIP_FILES.has(htmlFile)) continue;

    const slug = route === "" ? "index" : route;
    const filePath = path.join(FRONTEND, htmlFile);
    const html = fs.readFileSync(filePath, "utf8");
    const $ = cheerio.load(html);

    const title =
      $("title").text().replace(/&amp;/g, "&").trim() || "Brancy";
    const breadcrumb = extractBreadcrumb($);
    const mainJsx = extractMainJsx($);
    const componentName = `${toPascalCase(slug)}Content`;

    fs.writeFileSync(
      path.join(COMPONENTS_DIR, `${componentName}.tsx`),
      generateComponent(slug, mainJsx),
      "utf8",
    );

    const pageDir =
      route === "" ? APP_DIR : path.join(APP_DIR, ...route.split("/"));
    fs.mkdirSync(pageDir, { recursive: true });

    const pageSource = generatePage(slug, componentName, breadcrumb, title);
    if (slug === "page-not-found") {
      fs.writeFileSync(path.join(APP_DIR, "not-found.tsx"), pageSource, "utf8");
    }

    fs.writeFileSync(path.join(pageDir, "page.tsx"), pageSource, "utf8");
    console.log(`Generated ${componentName}`);
  }
}

main();
