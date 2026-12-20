import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";

export const INDEX_START = "<!-- nightcrew:index:start -->";
export const INDEX_END = "<!-- nightcrew:index:end -->";
export const SCRIPTS_START = "<!-- nightcrew:scripts:start -->";
export const SCRIPTS_END = "<!-- nightcrew:scripts:end -->";

function replaceBlock(text, start, end, block) {
  const pattern = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (pattern.test(text)) return text.replace(pattern, block);
  return `${text.trimEnd()}\n\n${block}\n`;
}

export function applyFixes(root, scan) {
  const applied = [];
  for (const broken of scan.brokenLinks) {
    if (!broken.fixableTo) continue;
    const filePath = join(root, broken.file);
    const fromDir = dirname(filePath);
    let target = relative(fromDir, join(root, broken.fixableTo));
    if (!target.startsWith(".")) target = `./${target}`;
    const before = readFileSync(filePath, "utf8");
    const after = before.split(`(${broken.link})`).join(`(${target})`);
    if (after !== before) {
      writeFileSync(filePath, after);
      applied.push(`link ${broken.file}: ${broken.link} -> ${target}`);
    }
  }
  if (scan.docsFiles.length > 0) {
    const indexPath = join(root, "docs", "INDEX.md");
    mkdirSync(dirname(indexPath), { recursive: true });
    const lines = scan.docsFiles
      .filter((file) => file !== "docs/INDEX.md")
      .map((file) => `- [${file.replace("docs/", "").replace(".md", "")}](${file.replace("docs/", "./")})`);
    const block = `${INDEX_START}\n## Index\n\n${lines.join("\n")}\n${INDEX_END}`;
    let before = "# Docs\n";
    try { before = readFileSync(indexPath, "utf8"); } catch { /* new index */ }
    const after = replaceBlock(before, INDEX_START, INDEX_END, block);
    if (after !== before) {
      writeFileSync(indexPath, after);
      applied.push("docs index regenerated");
    }
  }
  if (scan.undocumentedScripts.length > 0) {
    const readmePath = join(root, "README.md");
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const rows = Object.entries(pkg.scripts ?? {}).map(
      ([name, cmd]) => `- \`npm run ${name}\` runs \`${cmd}\``,
    );
    const block = `${SCRIPTS_START}\n## Scripts\n\n${rows.join("\n")}\n${SCRIPTS_END}`;
    const before = readFileSync(readmePath, "utf8");
    const after = replaceBlock(before, SCRIPTS_START, SCRIPTS_END, block);
    if (after !== before) {
      writeFileSync(readmePath, after);
      applied.push(`scripts documented: ${scan.undocumentedScripts.join(", ")}`);
    }
  }
  return applied;
}
