// Tests for the memory refusals: exit 11 is only for Sonic, and the memory refusal of the other
// engines exits 1 with "free memory to load the" or "insufficient memory" in the message.
// Run: node --test tools/test/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { exitHelp as audiobookHelp } from "../../skills/audiobook-chapters/scripts/lib.mjs";
import { exitHelp as podcastHelp } from "../../skills/podcast-episode/scripts/lib.mjs";
import { cliFailure, MEMORY_HELP } from "../../skills/ad-voiceover/scripts/vois-voice.mjs";

const NEW = "There is not sufficient free memory to load the Omni engine. The engine must have approximately 10 GiB of free memory, but only 4 GiB is available. Close other apps or use the Fast engine.";
const OLD = "Not enough free memory to load the Omni engine. It needs about 11 GB free; 4 GB is available. Close other apps or use the Fast engine.";
const SWITCH = "Failed to initialize Expressive engine: insufficient memory: 900 MB available; 2400 MB required";
const NATIVE = "Omni could not complete voice preparation because the system has insufficient available memory at the model loading stage. Close memory-heavy applications or free memory before retrying.";
const SONIC = "Not enough free memory to start Sonic beside the active engine: 300 MB available, 2048 MB required";
const json = (code, message) => JSON.stringify({ error: { code, message } }, null, 2);

for (const [name, help] of [["audiobook-chapters", audiobookHelp], ["podcast-episode", podcastHelp]]) {
  test(`${name}: exit 1 with a memory message gives the memory help`, () => {
    for (const message of [NEW, OLD, SWITCH, NATIVE]) {
      assert.match(help(1, json(-32603, `TTS generation failed: ${message}`)), /free memory for (this|the selected) engine/, message);
    }
  });

  test(`${name}: exit 1 with a different message is not a memory refusal`, () => {
    assert.doesNotMatch(help(1, json(-32603, "Something else failed")), /memory/);
  });

  test(`${name}: exit 11 is the Sonic memory refusal`, () => {
    assert.match(help(11, json(-32008, SONIC)), /start Sonic/);
  });
}

test("vois-voice.mjs: exit 1 with a memory message gives the memory help", () => {
  for (const message of [NEW, OLD, SWITCH, NATIVE]) {
    const err = cliFailure("tts generate", { code: 1, error: { code: -32603, message }, message });
    assert.ok(err.message.includes(MEMORY_HELP), err.message);
  }
  const other = cliFailure("tts generate", { code: 1, error: { code: -32603, message: "Something else failed" }, message: "Something else failed" });
  assert.ok(!other.message.includes(MEMORY_HELP));
  const sonic = cliFailure("tts generate", { code: 11, error: { code: -32008, message: SONIC }, message: SONIC });
  assert.match(sonic.message, /start Sonic/);
});

test("direct-lines.mjs stops after the first memory refusal of Omni", { skip: process.platform === "win32" }, () => {
  const dir = mkdtempSync(join(tmpdir(), "direct-lines-"));
  const cli = join(dir, "fake-vois-cli");
  writeFileSync(cli, `#!/usr/bin/env node
process.stdout.write(JSON.stringify({ error: { code: -32603, message: ${JSON.stringify(`TTS generation failed: ${NEW}`)} } }));
process.exit(1);
`);
  chmodSync(cli, 0o755);
  const plan = join(dir, "plan.json");
  writeFileSync(plan, JSON.stringify({
    engine: "omni", voice: "omni_voice", language: "English", instruct: "Calm and warm.",
    lines: [{ id: "a", text: "First line." }, { id: "b", text: "Second line." }],
  }));
  const script = resolve(dirname(fileURLToPath(import.meta.url)), "../../skills/direct-a-voice/scripts/direct-lines.mjs");
  const r = spawnSync(process.execPath, [script, plan, "--out", join(dir, "out"), "--takes", "2", "--cli", cli], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.equal((r.stdout.match(/^FAIL /gm) || []).length, 1, r.stdout);
  assert.match(r.stderr, /STOP Not sufficient free memory/);
});
