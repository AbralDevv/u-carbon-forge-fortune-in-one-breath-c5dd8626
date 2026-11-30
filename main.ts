import { mkdirSync, writeFileSync } from "node:fs";
// One-breath fortune for a 2026 life: attention is the thing worth spending well.
const line: string = "A notification can wait; the person across the table cannot."; // 60 chars
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");
