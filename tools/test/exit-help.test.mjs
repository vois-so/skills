// Tests for exitHelp in the lib.mjs of audiobook-chapters and podcast-episode.
// Run: node --test tools/test/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

import { exitHelp as audiobookHelp } from "../../skills/audiobook-chapters/scripts/lib.mjs";
import { exitHelp as podcastHelp } from "../../skills/podcast-episode/scripts/lib.mjs";

const stderr = (data, message = "refused") => JSON.stringify({ error: { code: -32005, message, data } }, null, 2);
const CONNECT = "Vois Studio couldn't confirm your paid plan. Connect to the internet and retry.";

for (const [name, help] of [["audiobook-chapters", audiobookHelp], ["podcast-episode", podcastHelp]]) {
  test(`${name}: exit 7 with plan_unconfirmed shows the message and no purchase page`, () => {
    const text = help(7, stderr({ feature: "cli", reason: "plan_unconfirmed" }, CONNECT));
    assert.ok(text.includes(CONNECT), text);
    assert.match(text, /Do not show a purchase page/);
    assert.doesNotMatch(text, /show purchase_url/);
  });

  test(`${name}: exit 7 for a function of the plan stops this step`, () => {
    const text = help(7, stderr({ feature: "cli_subscription" }));
    assert.match(text, /does not include this function \(cli_subscription\)/);
    assert.match(text, /Stop this step/);
  });

  test(`${name}: exit 7 with no JSON error reads status first`, () => {
    const text = help(7, "Error: something");
    assert.match(text, /Run: vois-cli status --format json/);
    assert.match(text, /access is unregistered/);
  });

  test(`${name}: other exit codes do not read stderr`, () => {
    assert.equal(help(5, stderr({ reason: "plan_unconfirmed" })), help(5));
  });
}
