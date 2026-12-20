# Architecture

## Crew

Scout is an Omega tool step. It walks markdown files in the target folder and
reports broken relative links, TODO and FIXME notes, and package scripts the
README never mentions. It writes nothing.

Fixer is an Omega tool step. It applies three safe repairs only. A broken link
is rewritten when exactly one file with that basename exists. A marked docs
index block is regenerated. A marked scripts block in the README is
regenerated. Every repair is idempotent, so running the fixer twice changes
nothing the second time.

Verifier is an Omega tool step. It rescans after the fixer and counts what
remains open.

Reporter is an Omega agent step with an empty tool list, so it can never call
the scout or fixer itself. It receives only counted facts. With OLLAMA_MODEL
set it runs on a free local Ollama model through Omega createOllamaChatProvider.
Without it, a deterministic keyless Omega testing provider formats the same
facts. The README states which one ran.

## Checkpoint and resume

The workflow is defineWorkflow from @future-agi/omega-core with steps input,
scout, fixer, verifier, reporter, output. AgentWorkflowRunner awaits the
checkpoint handler after every superstep. The handler writes checkpoint.json
through a temporary file plus rename, so a kill during the write leaves the
previous checkpoint whole. On startup, an unfinished checkpoint resumes at its
next node ids. Finished steps never run again. The step that was running when
the process died runs again, which is safe here because every fixer repair is
idempotent.

Proven locally on 20 December 2026. The process was killed with SIGKILL while
the fixer hung. The log showed one scout completion before the kill. After
restart the log showed cycle.resume with next fixer, the fixer completed, and
the scout count stayed at one.

## Log and memory

Every event appends one timestamped JSON line to runs/live/nightcrew.jsonl.
The morning report is written to runs/live/MORNING-REPORT.md each cycle. Each
cycle summary is stored through FileMemoryStore from
@future-agi/omega-memory in runs/live/memory.json. That folder also holds a
local memory key file, so runs stays out of git.

## Night run

One cycle every five minutes for 74 cycles spans a little over six hours from
first cycle start to last cycle end. The command is in the README. The log is
real process output with real timestamps. It is never backfilled.

## Limits

The crew edits markdown only. It does not open pull requests, merge, push, or
touch code. Ambiguous broken links are reported, never guessed. TODO and FIXME
notes are reported for a human, never deleted.
