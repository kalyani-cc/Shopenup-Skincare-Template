import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const FRONTEND = path.join(ROOT, "..", "Frontend");
const OUT_STYLES = path.join(ROOT, "src", "styles");
const OUT_CONTENT = path.join(ROOT, "src", "content");
const OUT_PAGES = path.join(ROOT, "src", "app");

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

function extractBetween(html, startTag, endTag) {
  const start = html.indexOf(startTag);
  if (start === -1) return "";
  const contentStart = start + startTag.length;
  const end = html.indexOf(endTag, contentStart);
  if (end === -1) return "";
  return html.slice(contentStart, end);
}

function extractStyles(html) {
  const styles = [];
  const regex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    styles.push(match[1]);
  }
  return styles.join("\n\n");
}

function extractScripts(html) {
  const bodyEnd = html.lastIndexOf("</body>");
  const bodyStart = html.indexOf("<body");
  const bodySection = html.slice(bodyStart, bodyEnd);
  const scripts = [];
  const regex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(bodySection)) !== null) {
    const content = match[1].trim();
    if (content) scripts.push(content);
  }
  return scripts.join("\n\n");
}

function extractBodyInner(html) {
  return extractBetween(html, "<body>", "</body>").trim();
}

function transformLinks(html) {
  let result = html;

  for (const [file, route] of Object.entries(ROUTE_MAP)) {
    const href = route === "" ? "/" : `/${route}`;
    const patterns = [
      new RegExp(`href="${file.replace(".", "\\.")}"`, "gi"),
      new RegExp(`href='${file.replace(".", "\\.")}'`, "gi"),
      new RegExp(`href="\\./${file.replace(".", "\\.")}"`, "gi"),
      new RegExp(`href='\\./${file.replace(".", "\\.")}'`, "gi"),
    ];
    for (const pattern of patterns) {
      result = result.replace(pattern, `href="${href}"`);
    }
  }

  result = result.replace(/href="\.\/"/g, 'href="/"');
  result = result.replace(/href="\."(?=[\s>])/g, 'href="/"');
  result = result.replace(/href='\.'(?=[\s>])/g, "href='/'");

  return result;
}

function stripScriptsFromBody(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, "").trim();
}

function toPageComponentName(route) {
  if (route === "") return "HomePage";
  return route
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writePage(route, htmlFile) {
  const base = htmlFile.replace(".html", "");
  const importPath = `@/content/html/${base}`;
  const componentName = toPageComponentName(route);

  const pageContent = `import HtmlPage from "@/components/HtmlPage";
import { metadata as pageMetadata } from "${importPath}.meta";
import html from "${importPath}.html";

export const metadata = pageMetadata;

export default function ${componentName}() {
  return <HtmlPage html={html} />;
}
`;

  if (route === "page-not-found") {
    fs.writeFileSync(path.join(OUT_PAGES, "not-found.tsx"), pageContent, "utf8");
    ensureDir(path.join(OUT_PAGES, "page-not-found"));
    fs.writeFileSync(
      path.join(OUT_PAGES, "page-not-found", "page.tsx"),
      pageContent,
      "utf8",
    );
    return;
  }

  const pageDir =
    route === "" ? OUT_PAGES : path.join(OUT_PAGES, ...route.split("/"));
  ensureDir(pageDir);
  fs.writeFileSync(path.join(pageDir, "page.tsx"), pageContent, "utf8");
}

function writeMeta(htmlFile, title, description) {
  const base = htmlFile.replace(".html", "");
  const metaContent = `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: ${JSON.stringify(title)},
  description: ${JSON.stringify(description)},
};
`;
  fs.writeFileSync(
    path.join(OUT_CONTENT, "html", `${base}.meta.ts`),
    metaContent,
    "utf8",
  );
}

function extractTitle(html) {
  const match = html.match(/<title>([\s\S]*?)<\/title>/i);
  return match ? match[1].replace(/&amp;/g, "&").trim() : "Brancy";
}

function extractDescription(html) {
  const match = html.match(
    /<meta\s+name="description"\s+content="([^"]*)"/i,
  );
  return match ? match[1] : "Brancy - Cosmetic & Beauty Salon Website";
}

function main() {
  ensureDir(OUT_STYLES);
  ensureDir(path.join(OUT_CONTENT, "html"));

  const indexPath = path.join(FRONTEND, "index.html");
  const indexHtml = fs.readFileSync(indexPath, "utf8");

  const styles = extractStyles(indexHtml);
  ensureDir(path.join(ROOT, "public", "template"));
  fs.writeFileSync(
    path.join(ROOT, "public", "template", "template.css"),
    styles,
    "utf8",
  );
  console.log(
    `Wrote template.css (${(styles.length / 1024 / 1024).toFixed(2)} MB)`,
  );

  const scripts = extractScripts(indexHtml);
  ensureDir(path.join(ROOT, "public", "template"));
  fs.writeFileSync(
    path.join(ROOT, "public", "template", "scripts.js"),
    scripts,
    "utf8",
  );
  console.log(`Wrote scripts.js (${(scripts.length / 1024).toFixed(2)} KB)`);

  const manifest = [];

  for (const [htmlFile, route] of Object.entries(ROUTE_MAP)) {
    const filePath = path.join(FRONTEND, htmlFile);
    if (!fs.existsSync(filePath)) {
      console.warn(`Skipping missing file: ${htmlFile}`);
      continue;
    }

    const html = fs.readFileSync(filePath, "utf8");
    const title = extractTitle(html);
    const description = extractDescription(html);
    let body = extractBodyInner(html);
    body = stripScriptsFromBody(body);
    body = transformLinks(body);

    const base = htmlFile.replace(".html", "");
    const htmlOutPath = path.join(OUT_CONTENT, "html", `${base}.html.ts`);
    fs.writeFileSync(
      htmlOutPath,
      `const html = ${JSON.stringify(body)};\nexport default html;\n`,
      "utf8",
    );

    writeMeta(htmlFile, title, description);
    writePage(route, htmlFile);
    manifest.push({ route: route || "/", htmlFile, title });
    console.log(`Converted ${htmlFile} -> /${route}`);
  }

  fs.writeFileSync(
    path.join(OUT_CONTENT, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    "utf8",
  );

  console.log(`\nDone. ${manifest.length} pages converted.`);
}

main();
