// Runs every vector in vectors/ against dist/, offline. Exit code 1 on any mismatch.
import { readdirSync, readFileSync } from "node:fs";
import { calculateBoneWeight } from "./dist/bone-weight.js";
import { calculateBazi, explainRelations, resolveBirth, scoreStrength } from "./dist/index.js";
import { computeBazi } from "./dist/lib/ziwei/bazi.js";

function chartOf(input, options) {
  const result = calculateBazi(input, options);
  if (!result.ok) throw new Error(result.error.code);
  return result.chart;
}

const CALLS = {
  resolveBirth: (input, options) => resolveBirth(input, options),
  calculateBazi: (input, options) => calculateBazi(input, options),
  explainRelations: (input, options) => explainRelations(chartOf(input, options)),
  scoreStrength: (input, options) => scoreStrength(chartOf(input, options)),
  calculateBoneWeight: (input) => calculateBoneWeight(...input),
  computeBazi: (input) => computeBazi(input),
};

// Objects may carry more fields than the vector lists; arrays must have the same length.
function difference(expected, actual, at = "result") {
  if (expected === null || typeof expected !== "object") {
    return Object.is(expected, actual) ? null : `${at}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`;
  }
  if (actual === null || typeof actual !== "object") return `${at}: expected a value, got ${JSON.stringify(actual)}`;
  if (Array.isArray(expected) && expected.length !== actual.length) {
    return `${at}: expected ${expected.length} items, got ${actual.length}`;
  }
  for (const [key, value] of Object.entries(expected)) {
    const found = difference(value, actual[key], `${at}.${key}`);
    if (found) return found;
  }
  return null;
}

const directory = new URL("./vectors/", import.meta.url);
let total = 0;
let failed = 0;
for (const file of readdirSync(directory).filter((name) => name.endsWith(".json")).sort()) {
  for (const vector of JSON.parse(readFileSync(new URL(file, directory), "utf8"))) {
    total += 1;
    let problem;
    try {
      problem = difference(vector.expected, CALLS[vector.call](vector.input, vector.options));
    } catch (error) {
      problem = `threw ${error.message}`;
    }
    if (problem) failed += 1;
    console.log(`${problem ? "FAIL" : "ok  "} ${file.replace(".json", "")}/${vector.id} [${vector.rules.join(" ")}]${problem ? ` ${problem}` : ""}`);
  }
}
console.log(`${total - failed}/${total} vectors match (Node ${process.versions.node}, tzdata ${process.versions.tz})`);
process.exitCode = failed ? 1 : 0;
