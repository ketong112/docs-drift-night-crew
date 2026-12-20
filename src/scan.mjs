import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";

const SKIP = new Set(["node_modules", ".git", "runs", ".omega"]);

export function listMarkdown(root, dir = root, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) listMarkdown(root, full, out);
    else if (name.endsWith(".md")) out.push(relative(root, full));
  }
  return out.sort();
}

export function extractLinks(text) {
  const links = [];
  const pattern = /\[[^\]]*\]\(([^)\s]+)\)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) links.push(match[1]);
  return links;
}

function isLocalLink(link) {
  return !/^(https?:|mailto:|#)/.test(link);
}

export function scanTarget(root) {
  const files = listMarkdown(root);
  const byBasename = new Map();
  for (const file of files) {
    const key = basename(file);
    byBasename.set(key, [...(byBasename.get(key) ?? []), file]);
  }
  const brokenLinks = [];
  const todos = [];
  for (const file of files) {
    const text = readFileSync(join(root, file), "utf8");
    for (const link of extractLinks(text)) {
      if (!isLocalLink(link)) continue;
      const clean = link.split("#")[0];
      if (!clean) continue;
      const target = resolve(dirname(join(root, file)), clean);
      if (!existsSync(target)) {
        const candidates = byBasename.get(basename(clean)) ?? [];
        brokenLinks.push({
          file,
          link,
          fixableTo: candidates.length === 1 ? candidates[0] : null,
        });
      }
    }
    text.split("\n").forEach((line, index) => {
      if (/\b(TODO|FIXME)\b/.test(line)) {
        todos.push({ file, line: index + 1, text: line.trim().slice(0, 120) });
      }
    });
  }
  let undocumentedScripts = [];
  const pkgPath = join(root, "package.json");
  const readmePath = join(root, "README.md");
  if (existsSync(pkgPath) && existsSync(readmePath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    const readme = readFileSync(readmePath, "utf8");
    undocumentedScripts = Object.keys(pkg.scripts ?? {}).filter(
      (name) => !readme.includes(name),
    );
  }
  const docsFiles = files.filter((file) => file.startsWith("docs/"));
  return { files, brokenLinks, todos, undocumentedScripts, docsFiles };
}
