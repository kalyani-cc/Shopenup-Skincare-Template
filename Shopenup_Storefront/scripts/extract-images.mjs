import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(
  path.join(__dirname, "..", "..", "Frontend", "product-compare.html"),
  "utf8",
);
const outDir = path.join(__dirname, "..", "public", "images");
fs.mkdirSync(outDir, { recursive: true });

const names = ["logo", "compare-1", "compare-2", "compare-3", "modal-product"];
let index = 0;

for (const match of html.matchAll(/src="(data:image\/[^"]+)"/g)) {
  if (index >= names.length) break;
  const src = match[1];
  const parsed = src.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!parsed) continue;
  const ext = parsed[1] === "jpeg" ? "jpg" : parsed[1];
  const file = path.join(outDir, `${names[index]}.${ext}`);
  fs.writeFileSync(file, Buffer.from(parsed[2], "base64"));
  console.log("wrote", file);
  index++;
}
