import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const copies = [
  ["assets/images/products", "cloudflare-dist/assets/images/products"],
  ["assets/drawings", "cloudflare-dist/assets/drawings"],
];

for (const [from, to] of copies) {
  const source = path.join(root, from);
  const target = path.join(root, to);

  if (!fs.existsSync(source)) {
    console.warn(`[cloudflare-assets] Missing source: ${from}`);
    continue;
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true });
  console.log(`[cloudflare-assets] Copied ${from} -> ${to}`);
}
