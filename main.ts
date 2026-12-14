// make.fun entry: fastest top-10 word frequency (Node.js 22, stdlib only).
const fs = require("fs");

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Pick the (only) .in file; ignore anything else in the directory.
const name = fs.readdirSync(inDir).find((f) => f.endsWith(".in"));
if (name === undefined) throw new Error("no .in file in " + inDir);
const id = name.slice(0, -3);

// Decode once to a one-byte (latin1) string: public API, no per-word
// Buffer->string transcoding, and slice() is cheap on one-byte strings.
const s = fs.readFileSync(inDir + "/" + name).toString("latin1");
const n = s.length;
const counts = new Map();

let i = 0;
while (i < n) {
  // skip whitespace (all allowed whitespace bytes are <= 32)
  while (i < n && s.charCodeAt(i) <= 32) i++;
  if (i >= n) break;
  const start = i;
  while (i < n && s.charCodeAt(i) > 32) i++;
  const w = s.slice(start, i);
  const c = counts.get(w);
  counts.set(w, c === undefined ? 1 : c + 1);
}

// Single-pass top-10 selection instead of sorting every distinct word.
// Order: count descending, then word ascending (total order on distinct words).
const topW = [];
const topC = [];
for (const [w, c] of counts) {
  let k = topW.length;
  if (k === 10) {
    const lc = topC[9];
    if (c < lc || (c === lc && w > topW[9])) continue;
    k = 9;
  } else {
    topW.push(w);
    topC.push(c);
  }
  while (k > 0 && (topC[k - 1] < c || (topC[k - 1] === c && topW[k - 1] > w))) {
    topW[k] = topW[k - 1];
    topC[k] = topC[k - 1];
    k--;
  }
  topW[k] = w;
  topC[k] = c;
}

let out = "";
for (let k = 0; k < topW.length; k++) out += topW[k] + " " + topC[k] + "\n";
fs.writeFileSync(outDir + "/" + id + ".out", out);
