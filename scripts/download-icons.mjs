import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const items = JSON.parse(await (await import("node:fs/promises")).readFile("tmp-items.json", "utf8"));
const ruHtml = await (await fetch("https://robrun.info/items/")).text();
const ru = new Map();
const ruRe =
  /href="\/items\/([^"/]+)\/"[\s\S]*?<img src="\/shared\/items\/([^"]+)"[\s\S]*?<strong>([^<]+)<\/strong>/g;
let match;
while ((match = ruRe.exec(ruHtml))) ru.set(match[1], match[3]);

const dir = "src/renderer/public/items";
mkdirSync(dir, { recursive: true });

const uniqueFiles = [...new Set(items.map((item) => item.file))];
let saved = 0;
let failed = 0;
for (let i = 0; i < uniqueFiles.length; i += 16) {
  const batch = uniqueFiles.slice(i, i + 16);
  await Promise.all(
    batch.map(async (file) => {
      const path = join(dir, file);
      if (existsSync(path)) {
        saved += 1;
        return;
      }
      const response = await fetch(`https://robrun.info/shared/items/${file}`);
      if (!response.ok) {
        failed += 1;
        console.log("fail", file, response.status);
        return;
      }
      writeFileSync(path, Buffer.from(await response.arrayBuffer()));
      saved += 1;
    }),
  );
}

const catalog = items.map((item) => ({
  id: item.id,
  file: item.file,
  name: item.name,
  ru: ru.get(item.id) ?? item.name,
}));
writeFileSync("src/renderer/src/data/items.json", JSON.stringify(catalog));
console.log({ items: catalog.length, files: uniqueFiles.length, saved, failed, ru: ru.size });
