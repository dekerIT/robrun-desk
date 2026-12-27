import { writeFileSync } from "node:fs";

const html = await (await fetch("https://robrun.info/en/items/")).text();
writeFileSync("tmp-items.html", html);
const re =
  /href="\/en\/items\/([^"/]+)\/"[\s\S]*?<img src="\/shared\/items\/([^"]+)"[\s\S]*?<strong>([^<]+)<\/strong>/g;
const items = [];
let match;
while ((match = re.exec(html))) {
  items.push({ id: match[1], file: match[2], name: match[3] });
}
writeFileSync("tmp-items.json", JSON.stringify(items, null, 2));
console.log("count", items.length);
const bush = items.find((item) => item.id === "bush_growing_3");
const lighter = items.find((item) => item.id === "lighter_5");
console.log("bush", bush);
console.log("lighter", lighter);
const bad = items.filter((item) => item.file !== `${item.id}.webp`);
console.log("mismatched files", bad.length);
console.log(bad.slice(0, 8));
