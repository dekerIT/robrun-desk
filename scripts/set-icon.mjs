import { rcedit } from "rcedit";

const exe = process.argv[2];
const icon = process.argv[3];
if (!exe || !icon) {
  throw new Error("Usage: node scripts/set-icon.mjs <exe> <icon.ico>");
}

await rcedit(exe, {
  icon,
  "version-string": {
    ProductName: "ROB RUN Desk",
    FileDescription: "ROB RUN Desk",
    OriginalFilename: "ROB RUN Desk.exe",
  },
});
