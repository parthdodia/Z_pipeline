// Pipeline proposals (Studio, docs/prd-in-app-fixes.md): a Claude fix run writes new copies of pipeline files in
// proposals/<id>/files/<repo path> with a proposal.md; the owner applies or discards them in Studio.
//
//   node ui/tools/proposal.mjs stage <id> <repo path>   copy a live file into the proposal, to edit the copy (Claude)
//   node ui/tools/proposal.mjs diff <id>                the proposal against the live files
//   node ui/tools/proposal.mjs apply <id>               (Studio, owner's button) put the copies in place, then check
//                                                       them (node --check, py_compile, JSON, typecheck); a failed
//                                                       check puts the old files back
//   node ui/tools/proposal.mjs revert <id>              (Studio) put back the files an applied proposal replaced
//   node ui/tools/proposal.mjs discard <id>             (Studio) mark it discarded (nothing is deleted)
import { existsSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { ROOT } from "../../scripts/lib.mjs";

const [cmd, id, path] = process.argv.slice(2);
const die = (m) => { console.log(`ERROR ${m}`); process.exit(1); };
if (!cmd || !id || !/^p-[\w-]{4,60}$/.test(id)) die("usage: proposal.mjs stage|diff|apply|revert|discard <id> [path]");
const dir = join(ROOT, "proposals", id);
const ALLOWED = [/^renderer\/src\//, /^scripts\//, /^schema\//, /^ui\/server\//, /^ui\/src\//, /^ui\/tools\//, /^\.claude\/skills\//, /^docs\//, /^art\/README\.md$/, /^CLAUDE\.md$/, /^niches\/[\w-]+\/config\.json$/];
const allowed = (p) => !p.includes("..") && !p.includes("\\") && ALLOWED.some((r) => r.test(p));
const stateFile = join(dir, "state.json");
const state = () => (existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : { state: "open" });
const setState = (s) => writeFileSync(stateFile, JSON.stringify({ ...state(), ...s }, null, 2) + "\n");
const listFiles = () => {
  const base = join(dir, "files");
  if (!existsSync(base)) return [];
  const out = [];
  const walk = (d, rel) => { for (const e of readdirSync(d, { withFileTypes: true })) { const r = rel ? `${rel}/${e.name}` : e.name; if (e.isDirectory()) walk(join(d, e.name), r); else out.push(r); } };
  walk(base, "");
  return out;
};
const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); };
// what a file held, line endings aside (null = no file); stage records it so apply can tell a stale copy (owner, 2026-12-24)
const fingerprint = (f) => (existsSync(f) ? createHash("sha256").update(readFileSync(f, "utf8").replace(/\r\n/g, "\n")).digest("hex") : null);
const baseFile = join(dir, "base.json");
const bases = () => (existsSync(baseFile) ? JSON.parse(readFileSync(baseFile, "utf8")) : {});

if (cmd === "stage") {
  if (!path || !allowed(path)) die(`not a file a proposal may change: ${path} (allowed: renderer/src, scripts, schema, ui/server, ui/src, ui/tools, .claude/skills, docs, art/README.md, CLAUDE.md, niches/*/config.json)`);
  const to = join(dir, "files", path);
  if (existsSync(to)) die(`${path} is already in the proposal: edit proposals/${id}/files/${path}`);
  if (existsSync(join(ROOT, path))) copy(join(ROOT, path), to);
  else { mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, ""); }
  writeFileSync(baseFile, JSON.stringify({ ...bases(), [path]: fingerprint(join(ROOT, path)) }, null, 2) + "\n");
  console.log(`Staged ${path}: edit proposals/${id}/files/${path}`);
  process.exit(0);
}

if (!existsSync(dir)) die(`no proposal ${id}`);
const files = listFiles();

if (cmd === "diff") {
  if (!files.length) die("the proposal has no files yet (stage one first)");
  for (const f of files) {
    const live = join(ROOT, f);
    const r = spawnSync("git", ["diff", "--no-index", "--no-color", "--", existsSync(live) ? live : "/dev/null", join(dir, "files", f)], { encoding: "utf8" });
    const out = (r.stdout || "").replace(/^(diff --git|index) .*\n/gm, "").replace(/^(---|\+\+\+) .*$/gm, (l) => l.startsWith("---") ? `--- ${f} (now)` : `+++ ${f} (proposed)`);
    console.log(out.trim() ? out : `(no change in ${f})`);
  }
  process.exit(0);
}

if (cmd === "discard") {
  if (state().state === "applied") die("this proposal is applied: revert it first");
  setState({ state: "discarded", discardedAt: new Date().toISOString() });
  console.log(`OK  proposal ${id} discarded (its files stay in proposals/${id}/)`);
  process.exit(0);
}

if (cmd === "revert") {
  const s = state();
  if (s.state !== "applied") die("this proposal is not applied");
  for (const f of s.replaced ?? []) {
    const before = join(dir, "before", f.path);
    if (f.existed) copy(before, join(ROOT, f.path));
    else console.log(`WARN  ${f.path} was new in this proposal; it stays (remove it by hand if it is not wanted)`);
  }
  setState({ state: "reverted", revertedAt: new Date().toISOString() });
  console.log(`OK  proposal ${id} reverted: ${(s.replaced ?? []).map((f) => f.path).join(", ")} back as they were`);
  if ((s.replaced ?? []).some((f) => f.path.startsWith("ui/server/"))) console.log("WARN  Studio's server code changed back: close Studio and start it again (start-studio.bat)");
  process.exit(0);
}

if (cmd === "apply") {
  const s = state();
  if (s.state === "applied") die("already applied");
  if (s.state === "discarded") die("this proposal was discarded");
  if (!existsSync(join(dir, "proposal.md"))) die("the proposal has no proposal.md (the run did not finish)");
  if (!files.length) die("the proposal changes no file");
  const bad = files.filter((f) => !allowed(f));
  if (bad.length) die(`not files a proposal may change: ${bad.join(", ")}`);
  // owner, 2026-12-24: two empty proposals were applied after the real fix and silently put the old script back.
  // A copy that changes nothing is refused; so is one made from a live file that has changed since it was staged
  // (another proposal or an edit came in between): applying it would undo that change.
  const unchanged = files.filter((f) => fingerprint(join(dir, "files", f)) === fingerprint(join(ROOT, f)));
  if (unchanged.length === files.length) die(`this proposal changes nothing: ${files.join(", ")} ${files.length === 1 ? "is" : "are"} the same as the live file${files.length === 1 ? "" : "s"}. Discard it.`);
  const b = bases();
  const stale = files.filter((f) => f in b && b[f] !== fingerprint(join(ROOT, f)));
  if (stale.length) die(`${stale.join(", ")} changed after this proposal was made (another proposal or an edit since), so applying it would undo that change. Discard it and ask for the fix again.`);
  const replaced = files.map((f) => ({ path: f, existed: existsSync(join(ROOT, f)) }));
  for (const f of replaced) if (f.existed) copy(join(ROOT, f.path), join(dir, "before", f.path));
  for (const f of files) copy(join(dir, "files", f), join(ROOT, f));
  console.log(`Applied ${files.length} file(s): ${files.join(", ")}. Checking ...`);
  const fails = [];
  const check = (label, cmdName, args, cwd = ROOT) => {
    const r = spawnSync(cmdName, args, { cwd, encoding: "utf8", shell: process.platform === "win32" && cmdName === "npm" });
    if (r.status === 0) console.log(`OK  ${label}`);
    else { fails.push(label); console.log(`ERROR ${label}: ${`${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").slice(-6).join(" | ")}`); }
  };
  for (const f of files) {
    if (/\.(mjs|js)$/.test(f)) check(`node --check ${f}`, process.execPath, ["--check", join(ROOT, f)]);
    if (/\.py$/.test(f)) check(`py_compile ${f}`, join(ROOT, ".venv", "Scripts", "python.exe"), ["-m", "py_compile", join(ROOT, f)]);
    if (/\.json$/.test(f)) { try { JSON.parse(readFileSync(join(ROOT, f), "utf8")); console.log(`OK  ${f} is valid JSON`); } catch (e) { fails.push(f); console.log(`ERROR ${f} is not valid JSON: ${e.message}`); } }
  }
  if (files.some((f) => /^ui\/src\/.*\.tsx?$/.test(f))) check("Studio typecheck (ui)", "npm", ["run", "typecheck"], join(ROOT, "ui"));
  if (files.some((f) => /^renderer\/src\/.*\.tsx?$/.test(f))) check("renderer typecheck", "npm", ["run", "typecheck"], join(ROOT, "renderer"));
  if (fails.length) {
    for (const f of replaced) if (f.existed) copy(join(dir, "before", f.path), join(ROOT, f.path));
    setState({ state: "failed", failedAt: new Date().toISOString(), fails });
    console.log(`ERROR the checks failed, so the old files are back in place: ${fails.join("; ")}`);
    process.exit(1);
  }
  setState({ state: "applied", appliedAt: new Date().toISOString(), replaced });
  if (files.some((f) => /^ui\/src\//.test(f))) {
    const r = spawnSync("npm", ["run", "build"], { cwd: join(ROOT, "ui"), encoding: "utf8", shell: process.platform === "win32" });
    console.log(r.status === 0 ? "OK  Studio's pages rebuilt (reload the page)" : "WARN  Studio's pages did not rebuild: run npm run build in ui/");
  }
  if (files.some((f) => f.startsWith("ui/server/"))) console.log("WARN  Studio's server code changed: close Studio and start it again (start-studio.bat)");
  if (files.some((f) => f.startsWith("renderer/src/"))) console.log("WARN  the renderer changed: render the preview again to see it");
  console.log(`OK  proposal ${id} applied`);
  process.exit(0);
}

die(`unknown command: ${cmd}`);
