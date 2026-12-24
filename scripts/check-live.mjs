// Compares this repo with its sources: the skill and tool list viewgum.com serves, the specs repository's data, and the industry
// skills' lock with business-video-skills at the locked commit. Exit 1 on drift.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const local = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const localBytes = (p) => readFileSync(new URL(`../${p}`, import.meta.url));
const getBytes = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": "viewgum-skills-check" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};
const get = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": "viewgum-skills-check" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
};

const drift = [];
const liveSkill = await getBytes("https://viewgum.com/agents/skill.md");
if (!liveSkill.equals(localBytes("skills/viewgum-shorts/SKILL.md"))) drift.push("skills/viewgum-shorts/SKILL.md differs from https://viewgum.com/agents/skill.md");

const card = JSON.parse(await get("https://viewgum.com/.well-known/mcp/server-card.json"));
const live = card.tools.map((t) => `${t.name}: ${t.description ?? ""}`).sort();
const ours = JSON.parse(local("mcp/tools.json")).tools.map((t) => `${t.name}: ${t.description}`).sort();
if (JSON.stringify(live) !== JSON.stringify(ours)) drift.push("mcp/tools.json differs from the live server card");

const names = ["safe-zones", "length-limits", "text-limits", "speaking-rates"];
const specs = await Promise.all(names.map((name) => fetch(`https://raw.githubusercontent.com/viewgum/short-form-video-specs/main/data/${name}.json`)));
// Without a sign-in GitHub allows 60 calls an hour per address, and its runners share theirs.
const token = process.env.GITHUB_TOKEN;
const repo = await fetch("https://api.github.com/repos/viewgum/short-form-video-specs", { headers: { "user-agent": "viewgum-skills-check", ...(token ? { authorization: `Bearer ${token}` } : {}) } });
if (repo.status !== 200 && repo.status !== 404) throw new Error(`api.github.com answered ${repo.status}`);
const unpublished = repo.status === 404;
if (unpublished) console.log("The specs repository is not published yet: references/ was not compared.");
else {
  for (const [i, res] of specs.entries()) {
    const file = `skills/short-form-specs/references/${names[i]}.json`;
    if (!res.ok) drift.push(`${file}: the specs repository answered ${res.status}`);
    else if (!Buffer.from(await res.arrayBuffer()).equals(localBytes(file))) drift.push(`${file} differs from the specs repository`);
  }
}

const lock = JSON.parse(local("scripts/business-skills.lock.json"));
const blobId = (bytes) => createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
for (const [file, id] of Object.entries(lock.files)) {
  const upstream = await getBytes(`https://raw.githubusercontent.com/viewgum/business-video-skills/${lock.commit}/${file}`);
  if (blobId(upstream) !== id) drift.push(`${file}: the lock differs from business-video-skills at ${lock.commit.slice(0, 7)}`);
}

if (drift.length) {
  console.error(drift.join("\n"));
  process.exit(1);
}
console.log(unpublished ? "in step with viewgum.com and business-video-skills" : "in step with viewgum.com, the specs repository and business-video-skills");
