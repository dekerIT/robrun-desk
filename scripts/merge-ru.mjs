import { readFileSync, writeFileSync } from "node:fs";

const items = JSON.parse(readFileSync("tmp-items.json", "utf8"));
const html = readFileSync("tmp-items-ru.html", "utf8");
const ru = new Map();
const re =
  /href="\/items\/([^"/]+)\/"[\s\S]*?<img src="\/shared\/items\/([^"]+)"[\s\S]*?<strong>([^<]+)<\/strong>/g;
let match;
while ((match = re.exec(html))) ru.set(match[1], match[3]);

const catalog = items.map((item) => ({
  id: item.id,
  file: item.file,
  name: item.name,
  ru: ru.get(item.id) ?? item.name,
}));
writeFileSync("src/renderer/src/data/items.json", JSON.stringify(catalog));
console.log({ items: catalog.length, ru: ru.size, lighter: catalog.find((item) => item.id === "lighter_5") });
