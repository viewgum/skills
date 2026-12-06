// Copies the industry skills from viewgum/business-video-skills at one commit into skills/, byte for byte, and records each file's
// git blob id in scripts/business-skills.lock.json. Edit them there, never here: npm test fails when a copy differs from the lock.
// Usage: node scripts/sync-business-skills.mjs [commit]   (no commit: the one already in the lock)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = "viewgum/business-video-skills";
const LOCK = new URL("./business-skills.lock.json", import.meta.url);
const root = (p) => new URL(`../${p}`, import.meta.url);
// The skill folder's README.md links into the other repository's README, examples and rules, so it stays there.
const SKIP = new Set(["README.md"]);
const OWN = ["ai-label-check", "deslop-script", "hook-check", "post-copy", "short-form-script", "short-form-specs", "upload-preflight", "viewgum-shorts"];

const blobId = (bytes) => createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");

const get = async (url, as) => {
  const res = await fetch(url, { headers: { "user-agent": "viewgum-skills-sync" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return as === "json" ? res.json() : Buffer.from(await res.arrayBuffer());
};

const old = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, "utf8")) : { files: {} };
const commit = process.argv[2] ?? old.commit;
if (!/^[0-9a-f]{40}$/.test(commit ?? "")) throw new Error("give the full 40-character commit id of viewgum/business-video-skills");

const tree = await get(`https://api.github.com/repos/${REPO}/git/trees/${commit}?recursive=1`, "json");
if (tree.truncated) throw new Error("the tree came back truncated");
const wanted = tree.tree.filter((e) => e.type === "blob" && /^skills\/[a-z0-9-]+\/./.test(e.path) && !SKIP.has(e.path.split("/").pop()));
const names = [...new Set(wanted.map((e) => e.path.split("/")[1]))].sort();
const clash = names.filter((n) => OWN.includes(n));
if (clash.length) throw new Error(`these names are this repository's own skills: ${clash.join(", ")}`);

const files = {};
const bodies = new Map();
for (const e of wanted) {
  const bytes = await get(`https://raw.githubusercontent.com/${REPO}/${commit}/${e.path}`);
  if (blobId(bytes) !== e.sha) throw new Error(`${e.path} did not match its blob id at ${commit}`);
  files[e.path] = e.sha;
  bodies.set(e.path, bytes);
}

// Only folders this script wrote before, or is writing now, are replaced.
const before = new Set(Object.keys(old.files).map((p) => p.split("/")[1]));
for (const n of new Set([...before, ...names])) {
  if (OWN.includes(n)) continue;
  if (!before.has(n) && existsSync(root(`skills/${n}`))) throw new Error(`skills/${n} exists and was not synced from ${REPO}`);
  rmSync(root(`skills/${n}`), { recursive: true, force: true });
}
for (const [p, bytes] of bodies) {
  mkdirSync(dirname(fileURLToPath(root(p))), { recursive: true });
  writeFileSync(root(p), bytes);
}
const sorted = Object.fromEntries(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(LOCK, `${JSON.stringify({ repository: `https://github.com/${REPO}`, commit, license: "CC-BY-4.0", files: sorted }, null, 2)}\n`);
console.log(`${names.length} skills, ${Object.keys(sorted).length} files from ${REPO} at ${commit.slice(0, 7)}`);
