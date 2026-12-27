import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const failed = [
  "vest5_m1.webp",
  "pharma_tools_2.webp",
  "action_camera_3_cumulative.webp",
  "cargo_production_workbench_upgrade_converter_1.webp",
  "lottery_ticket_high_1.webp",
  "vip_key_2.webp",
  "gunpowder_3.webp",
  "longhorn_van.webp",
  "backpack_4.webp",
];

for (const file of failed) {
  const path = join("src/renderer/public/items", file);
  if (existsSync(path)) {
    console.log("have", file);
    continue;
  }
  const response = await fetch(`https://robrun.info/shared/items/${file}`);
  console.log(file, response.status);
  if (response.ok) writeFileSync(path, Buffer.from(await response.arrayBuffer()));
}

const html = await (await fetch("https://robrun.info/items/")).text();
writeFileSync("tmp-items-ru.html", html);
const idx = html.indexOf("lighter_5");
console.log(html.slice(Math.max(0, idx - 180), idx + 280));
