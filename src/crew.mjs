import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  AgentWorkflowRunner,
  OmegaRuntime,
  ProviderRegistry,
  ToolRegistry,
  agentStep,
  createOllamaChatProvider,
  defineWorkflow,
  inputStep,
  outputStep,
  tool,
  toolStep,
} from "@future-agi/omega-core";
import { functionModel } from "@future-agi/omega-core/testing";
import { FileMemoryStore, createMemoryRecord } from "@future-agi/omega-memory";
import { scanTarget } from "./scan.mjs";
import { applyFixes } from "./fix.mjs";

export function pickProvider(env = process.env) {
  if (env.OLLAMA_MODEL) {
    return {
      kind: "ollama-local",
      provider: createOllamaChatProvider({
        model: env.OLLAMA_MODEL,
        baseUrl: env.OLLAMA_HOST ?? "http://localhost:11434",
        numCtx: 4096,
      }),
    };
  }
  return {
    kind: "deterministic-keyless",
    provider: functionModel({
      id: "nightcrew-reporter",
      respond: (request) => {
        const text = JSON.stringify(request.messages ?? []);
        const grab = (label) => {
          const found = text.match(new RegExp(`${label}=([0-9]+)`));
          return found ? found[1] : "?";
        };
        return [
          "Morning report from the night crew.",
          `Scanned ${grab("files")} markdown files.`,
          `Fixed ${grab("applied")} drift items.`,
          `Still open: ${grab("broken")} broken links, ${grab("todos")} TODO or FIXME notes.`,
          "Nothing was merged or pushed. A human reviews every change first.",
        ].join(" ");
      },
    }),
  };
}

function summarise(scan) {
  return {
    files: scan.files.length,
    brokenLinks: scan.brokenLinks,
    todos: scan.todos,
    undocumentedScripts: scan.undocumentedScripts,
    docsFiles: scan.docsFiles,
  };
}

export function buildCrew({ target, runsDir, env = process.env, log }) {
  const { kind, provider } = pickProvider(env);
  const tools = new ToolRegistry();
  const register = (definition) => tools.register(definition);

  register(tool({
    name: "scout_scan",
    description: "Scout agent: scan markdown docs for drift. Read only.",
    inputSchema: { target: "string" },
    execute: async () => {
      log("scout.start", { target });
      const scan = scanTarget(target);
      const summary = summarise(scan);
      log("scout.done", { files: summary.files, broken: summary.brokenLinks.length, todos: summary.todos.length });
      return summary;
    },
  }));

  register(tool({
    name: "fixer_apply",
    description: "Fixer agent: apply only safe, reversible docs fixes.",
    inputSchema: { target: "string" },
    execute: async () => {
      log("fixer.start", {});
      if (env.NIGHTCREW_HANG_STEP === "fixer") {
        log("fixer.hanging", { note: "pull the plug demo hook" });
        await new Promise(() => setInterval(() => {}, 1000));
      }
      const applied = applyFixes(target, scanTarget(target));
      log("fixer.done", { applied });
      return { applied, appliedCount: applied.length };
    },
  }));

  register(tool({
    name: "verifier_check",
    description: "Verifier agent: rescan after fixes and count what remains.",
    inputSchema: { target: "string" },
    execute: async () => {
      const scan = scanTarget(target);
      const result = {
        files: scan.files.length,
        broken: scan.brokenLinks.length,
        todos: scan.todos.length,
        undocumented: scan.undocumentedScripts.length,
      };
      log("verifier.done", result);
      return result;
    },
  }));

  const reporterSpec = {
    id: "morning-reporter",
    name: "Morning reporter",
    instructions: "Write a short honest morning report from the facts given. Never invent numbers.",
    model: provider.id,
    tools: [],
  };

  const workflow = defineWorkflow({
    id: "docs-drift-night-crew",
    name: "Docs drift night crew",
    steps: [
      inputStep(),
      toolStep("scout", "scout_scan", { arguments: { target: "{{input.target}}" }, retry: { maxAttempts: 2, backoffMs: 100 } }),
      toolStep("fixer", "fixer_apply", { arguments: { target: "{{input.target}}" } }),
      toolStep("verifier", "verifier_check", { arguments: { target: "{{input.target}}" } }),
      agentStep("reporter", reporterSpec, {
        input:
          "Facts: files={{nodes.verifier.content.files}} applied={{nodes.fixer.content.appliedCount}} " +
          "broken={{nodes.verifier.content.broken}} todos={{nodes.verifier.content.todos}}. Write the morning report.",
      }),
      outputStep("final", { inputFrom: "nodes.reporter.content" }),
    ],
  }).workflow;

  const checkpointFile = join(runsDir, "checkpoint.json");
  const onEvent = (event) => {
    if (event.kind !== "workflow.checkpointed") return;
    const tmp = `${checkpointFile}.tmp`;
    writeFileSync(tmp, JSON.stringify({ workflowRunId: event.workflowRunId, checkpoint: event.checkpoint }));
    renameSync(tmp, checkpointFile);
    log("checkpoint", {
      phase: event.checkpoint.phase,
      superstep: event.checkpoint.superstep,
      next: event.checkpoint.nextNodeIds,
    });
  };

  const runtime = new OmegaRuntime({ tools, providers: new ProviderRegistry().register(provider) });
  const runner = new AgentWorkflowRunner({ runtime, agents: [reporterSpec], onEvent });
  return { runner, workflow, checkpointFile, providerKind: kind };
}

export async function runCycle({ target, runsDir, env = process.env }) {
  mkdirSync(runsDir, { recursive: true });
  const logFile = join(runsDir, "nightcrew.jsonl");
  const log = (event, data = {}) => {
    const row = { ts: new Date().toISOString(), event, ...data };
    appendFileSync(logFile, `${JSON.stringify(row)}\n`);
    console.log(JSON.stringify(row));
  };
  const crew = buildCrew({ target, runsDir, env, log });
  log("cycle.start", { target, provider: crew.providerKind });
  let result;
  if (existsSync(crew.checkpointFile)) {
    const saved = JSON.parse(readFileSync(crew.checkpointFile, "utf8"));
    if (saved.checkpoint.phase !== "finished") {
      log("cycle.resume", { phase: saved.checkpoint.phase, next: saved.checkpoint.nextNodeIds });
      result = await crew.runner.resume(
        crew.workflow,
        { input: saved.checkpoint.state.input },
        { checkpoint: saved.checkpoint },
      );
    }
  }
  if (!result) {
    result = await crew.runner.run(crew.workflow, { input: { target: resolve(target) } });
  }
  log("cycle.done", { status: result.status });
  const report = typeof result.output === "string" ? result.output : JSON.stringify(result.output);
  writeFileSync(join(runsDir, "MORNING-REPORT.md"), `# Morning report\n\n${report}\n\nGenerated ${new Date().toISOString()} by the docs drift night crew on Omega. Provider: ${crew.providerKind}.\n`);
  try {
    const store = new FileMemoryStore(join(runsDir, "memory.json"));
    await store.put(createMemoryRecord({
      scope: "workspace",
      workspaceId: "nightcrew",
      content: `Night crew cycle ${new Date().toISOString()} status ${result.status}. ${report}`,
      tags: ["nightcrew", "morning-report"],
      importance: 0.6,
    }));
    log("memory.saved", {});
  } catch (error) {
    log("memory.failed", { error: String(error).slice(0, 200) });
  }
  return result;
}
