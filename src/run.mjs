import { runCycle } from "./crew.mjs";

function arg(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

const target = arg("--target", "sample");
const runsDir = arg("--runs", "runs");
const cycles = Number(arg("--cycles", "1"));
const intervalMs = Number(arg("--interval-ms", "0"));

for (let cycle = 1; cycle <= cycles; cycle += 1) {
  const started = Date.now();
  const result = await runCycle({ target, runsDir });
  console.log(JSON.stringify({ ts: new Date().toISOString(), event: "loop.cycle", cycle, of: cycles, status: result.status }));
  if (cycle < cycles && intervalMs > 0) {
    const wait = Math.max(0, intervalMs - (Date.now() - started));
    await new Promise((done) => setTimeout(done, wait));
  }
}
