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
  return out.sort((left, right) => {
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  });
}

export function extractLinks(text) {
  const links = [];
  let hasOpeningBracket = false;

  let index = 0;
  while (index < text.length) {
    const char = text[index];
    index += 1;
    if (char === "[") {
      hasOpeningBracket = true;
      continue;
    }
    if (char !== "]" || !hasOpeningBracket) continue;

    hasOpeningBracket = false;
    if (text[index] !== "(") continue;

    const linkStart = index + 1;
    let linkEnd = linkStart;
    while (
      linkEnd < text.length &&
      text[linkEnd] !== ")" &&
      !/\s/.test(text[linkEnd])
    ) {
      linkEnd += 1;
    }

    if (linkEnd > linkStart && text[linkEnd] === ")") {
      links.push(text.slice(linkStart, linkEnd));
      index = linkEnd + 1;
    } else {
      // Resume at the character that ended the candidate so a later
      // well formed link in the same text is still found in one pass.
      index = Math.max(index, linkEnd);
    }
  }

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
  const duplicateHeadings = [];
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
    const headings = new Map();
    let inFence = false;
    text.split("\n").forEach((line, index) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (!inFence) {
        const match = line.match(/^#{1,6}\s+/);
        if (match) {
          let heading = line.slice(match[0].length).trim();
          while (heading.endsWith("#")) heading = heading.slice(0, -1).trimEnd();
          if (heading) {
            const key = heading.toLowerCase();
            const entry = headings.get(key) ?? { file, heading, count: 0 };
            entry.count += 1;
            headings.set(key, entry);
          }
        }
      }
      if (/\b(TODO|FIXME)\b/.test(line)) {
        todos.push({ file, line: index + 1, text: line.trim().slice(0, 120) });
      }
    });
    for (const entry of headings.values()) {
      if (entry.count > 1) duplicateHeadings.push(entry);
    }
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
  return { files, brokenLinks, todos, duplicateHeadings, undocumentedScripts, docsFiles };
}
