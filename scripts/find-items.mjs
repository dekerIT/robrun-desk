import { readFileSync } from "node:fs";

const items = JSON.parse(readFileSync("tmp-items.json", "utf8"));
for (const needle of ["grow", "seed", "plant", "harvest", "weed", "drug", "bed", "lamp", "pump", "safe", "freezer", "reactor"]) {
  const hits = items.filter(
    (item) => item.name.toLowerCase().includes(needle) || item.id.toLowerCase().includes(needle) || item.file.toLowerCase().includes(needle),
  );
  console.log("---", needle, hits.length);
  for (const hit of hits.slice(0, 10)) console.log(hit.id, hit.file, hit.name);
}
