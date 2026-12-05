// Tests for the readiness step of podcast-episode make-episode.mjs, with a fake vois-cli.
// Run: node --test tools/test/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), "../../skills/podcast-episode/scripts/make-episode.mjs");

// "status" gives FAKE_STATUS. "license status" gives FAKE_LICENSE, or exits 1 if FAKE_LICENSE_EXIT is set.
// Every other command exits 64, so the test fails if the script goes past the readiness step.
const FAKE = `#!/usr/bin/env node
const args = process.argv.slice(2).filter((a, i, all) => a !== "--format" && all[i - 1] !== "--format");
if (args[0] === "status") { process.stdout.write(process.env.FAKE_STATUS); process.exit(0); }
if (args[0] === "license" && args[1] === "status") {
  if (process.env.FAKE_LICENSE_EXIT) process.exit(Number(process.env.FAKE_LICENSE_EXIT));
  process.stdout.write(process.env.FAKE_LICENSE); process.exit(0);
}
process.stderr.write("unexpected command: " + args.join(" ")); process.exit(64);
`;

function run(status, env = {}) {
  const dir = mkdtempSync(join(tmpdir(), "make-episode-"));
  const cli = join(dir, "fake-vois-cli");
  writeFileSync(cli, FAKE);
  chmodSync(cli, 0o755);
  writeFileSync(join(dir, "script.txt"), "[Maya]: Welcome back.\n[Theo]: Thank you.\n");
  writeFileSync(join(dir, "episode.json"), JSON.stringify({
    show: "Test", title: "Test", language: "English", script: "script.txt",
    hosts: { Maya: "podcasts_ai_voices/maya_brooks", Theo: "podcasts_ai_voices/kai_mercer" },
  }));
  return spawnSync(process.execPath, [SCRIPT, join(dir, "episode.json")], {
    encoding: "utf8",
    env: { ...process.env, VOIS_CLI: cli, FAKE_STATUS: JSON.stringify(status), ...env },
  });
}

const REGISTER = { next_action: "register", license_valid: false, cli_access_enabled: false, purchase_url: "https://vois.so/pricing#credits" };

test("register with an unregistered device gives the registration step, not a purchase page", { skip: process.platform === "win32" }, () => {
  const r = run(REGISTER, { FAKE_LICENSE: JSON.stringify({ access: "unregistered", message: null, license: null }) });
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 7, out);
  assert.match(out, /do the registration in Vois Studio/);
  assert.match(out, /vois-cli license activate/);
  assert.doesNotMatch(out, /Purchase page|pricing/);
});

test("register with a failed license status gives the Settings step, not a purchase page", { skip: process.platform === "win32" }, () => {
  const r = run(REGISTER, { FAKE_LICENSE_EXIT: "1" });
  const out = r.stdout + r.stderr;
  assert.equal(r.status, 7, out);
  assert.match(out, /Settings > License/);
  assert.doesNotMatch(out, /Purchase page|pricing|registration/);
});

test("upgrade_plan keeps the purchase page of vois-cli", { skip: process.platform === "win32" }, () => {
  const r = run({ next_action: "upgrade_plan", cli_access_enabled: false, purchase_url: "https://vois.so/pro/lifetime-upgrade" });
  assert.equal(r.status, 7);
  assert.match(r.stdout + r.stderr, /Purchase page: https:\/\/vois\.so\/pro\/lifetime-upgrade/);
});
