# Docs Drift Night Crew

A small Omega agent crew that does one boring developer chore overnight: it keeps
markdown documentation honest. A scout scans a repository for broken relative
links, TODO and FIXME notes, and package scripts that the README never mentions.
A fixer applies only safe and reversible repairs. A verifier rescans. A reporter
writes the morning report. Nothing is merged or pushed by the crew. A human
reviews every change first.

## How it runs on Omega

The crew is an Omega workflow built with `defineWorkflow` from
`@future-agi/omega-core`. Scout, fixer and verifier are Omega tool steps. The
reporter is an Omega agent step with no tools offered. Every superstep writes an
atomic checkpoint to `runs/checkpoint.json` before the next step starts, so a
killed process resumes from the last saved step and never repeats finished
work. Each cycle summary is also stored with `FileMemoryStore` from
`@future-agi/omega-memory`. `@future-agi/omega-sdk` is installed as part of the
official Night Shift starter set.

## Model choice, stated honestly

No paid model key is needed to run this project.

1. Set `OLLAMA_MODEL` to a free local model served by Ollama, for example
   `qwen2.5-coder:0.5b`. The reporter then runs through Omega's
   `createOllamaChatProvider` against your own machine.
2. Leave it unset and the reporter uses Omega's deterministic keyless
   `functionModel` from `@future-agi/omega-core/testing`. It formats the exact
   facts the verifier counted. It is not presented as an AI model.

## Run it

```sh
npm install
npm test
node src/run.mjs --target sample --runs runs/demo
```

Point `--target` at any repository folder you are allowed to modify. The crew
only edits markdown files and only in three ways: it rewrites a broken link when
exactly one file with that name exists, it regenerates a marked docs index
block, and it regenerates a marked scripts block in the README.

## The night shift

```sh
node src/run.mjs --target /path/to/repo --runs runs/live --cycles 74 --interval-ms 300000
```

That runs one cycle every five minutes for a little over six hours and appends
a timestamped JSON line for every event to `runs/live/nightcrew.jsonl`. The
morning report lands in `runs/live/MORNING-REPORT.md`.

## Pull the plug test

```sh
NIGHTCREW_HANG_STEP=fixer node src/run.mjs --target sample --runs runs/plug
# kill the process while the fixer hangs, then run again without the variable
node src/run.mjs --target sample --runs runs/plug
```

The second run logs `cycle.resume` and continues at the fixer. The scout does
not run again.

## Build tools disclosure

This local build was written with Muse as the coding assistant. Tirion has
not been used yet. The Night Shift rules require Tirion as the main build tool,
so before any submission the project must be rebuilt or meaningfully extended
inside Tirion with a free local Ollama model, and that session must be shown in
the demo video. Until then this repository is a working local prototype, not a
qualifying submission.
