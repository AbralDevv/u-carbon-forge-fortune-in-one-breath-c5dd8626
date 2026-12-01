import { mkdirSync, writeFileSync } from "node:fs";

const line = "Let the loading icon spin; some answers still arrive on foot.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, { encoding: "utf8" });
writeFileSync("entry.txt", line, { encoding: "utf8" });

process.stdout.write(line);
