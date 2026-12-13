# Changelog

## 0.2.4 (2026-12-13)

The `vois-cli` skill (0.2.4) agrees with Vois Studio 2.7.0. See the [Vois Studio changelog](https://vois.so/changelog?utm_source=github&utm_medium=skills&utm_campaign=oss). This version corrects the memory errors. Vois Studio 2.5.0 and after give these errors:

- Exit code 11 (`-32008`) is only for Sonic in `speak` and `tts generate --engine sonic`. Its message starts with "Not enough free memory to start Sonic beside the active engine". Vois Studio 2.7.0 does not change this message.
- A memory refusal of Fast, Expressive, Multilingual, Omni or Craft gives exit code 1 (`-32603`). Sonic in `script generate` and `model switch` also gives exit code 1. The message has "free memory to load the" (the words of 2.7.0 and of previous versions). For Fast, Expressive and Multilingual, `model switch` gives "insufficient memory".
- The skills and their scripts find these memory refusals in the message for exit code 1. The script of direct-a-voice stops after the first memory refusal. Before, the script tried each remaining take.
- The 0.2.3 entry says that the message for exit code 11 changed. This was not correct. This version corrects the two lines of that entry.
- The changed skills are vois-cli (0.2.4), ad-voiceover, audio-qa, audiobook-chapters, direct-a-voice, explainer-voiceover, faceless-short, game-barks, hyperframes-voiceover, localize-audio, podcast-episode, remotion-voiceover and write-for-voice. The plugin is 0.2.4.

## 0.2.3 (2026-12-13)

The `vois-cli` skill (0.2.3) agrees with Vois Studio 2.7.0. See the [Vois Studio changelog](https://vois.so/changelog?utm_source=github&utm_medium=skills&utm_campaign=oss). Vois Studio 2.7.0 adds no commands, flags, exit codes or `data.reason` values. These results, messages and rules changed:

- The result of `speaker create` has `color`. The text output ends with "and color '<hex>'". A color from `--color` stays when the user saves the script in Vois Studio and when the speaker moves. Without `--color`, the speaker gets the color of its position in the script when the user saves the script.
- A memory refusal of Fast, Expressive, Multilingual, Omni or Craft has a new message. The message starts with "There is not sufficient free memory to load the <engine> engine. The engine must have approximately N GiB of free memory, but only M GiB is available." This refusal gives exit code 1 (`-32603`), not exit code 11. Exit code 11 (`-32008`) is only for Sonic, and its message does not change.
- The text output of `model list` shows each download in decimal units (1 GB is 1000 MB). The `size_human` field of the JSON output does not change. The download table in the `vois-cli` skill uses decimal units.
- With `--speed`, Expressive, Multilingual, Omni and Craft keep the pitch of the voice. For these engines and a speed that is not 1.0, Vois Studio does not use audio that a previous version keeps. It generates the audio again. Sonic and Fast do not change.
- `voice clone` does not accept audio with a sample rate of more than 768 kHz. It stops with exit code 1. The sample check of clone-with-consent shows FAIL for this audio. An `--input` file of `export mp3`, `export audio` or `export with-profile` with a sample rate of more than 768 kHz stops the command with exit code 6.
- Omni and Craft use less memory. The `vois-cli` skill and direct-a-voice give the memory for "High quality" and "Efficient". For a memory refusal (exit code 1, with "free memory to load the" in the message), direct-a-voice tells the user to close other apps or to select "Efficient".
- The changed skills are vois-cli (0.2.3), clone-with-consent (0.1.2) and direct-a-voice (0.1.2). The plugin is 0.2.3.

## 0.2.2 (2026-12-05)

The `vois-cli` skill (0.2.2) agrees with Vois Studio 2.6.5. See the [Vois Studio changelog](https://vois.so/changelog?utm_source=github&utm_medium=skills&utm_campaign=oss). These rules and messages changed:

- If Vois Studio cannot examine a paid plan online, `status` gives `next_action: "connect_and_retry"`, an empty `purchase_url` and a `message`. The skills show this message and do not show a purchase link. Before, some skills showed the pricing page to a user who has a paid plan.
- The scripts of ad-voiceover, explainer-voiceover, faceless-short, hyperframes-voiceover, remotion-voiceover and podcast-episode use the same rule. For `data.reason: "plan_unconfirmed"`, they tell the user to connect to the internet.
- For `next_action: "register"`, the skills read `license status` first. If `access` is `validation_unavailable` or `verification_required`, they show its `message` and do not tell the user to get a license. An example is a deactivation that is not complete. If `access` is `unregistered`, they tell the user to do the registration or to activate a license key. If `license status` gives an error, this does not show that there is no license.
- The scripts of ad-voiceover, explainer-voiceover, faceless-short, hyperframes-voiceover and remotion-voiceover stop on `next_action: "contact_support"` before they generate audio, also with CLI access and export credits. The mastering step of explainer-voiceover and faceless-short uses the same help for `data.reason: "plan_unconfirmed"`.
- The scripts of audiobook-chapters and podcast-episode read the JSON error of vois-cli for exit code 7. For `plan_unconfirmed`, they show the message and no purchase page. For a function that the plan does not include, they stop that step. podcast-episode uses JSON output for `export compile-script`.
- For an exit code 7 with `data.feature` of a function, for example `cli_subscription`, the `vois-cli` skill stops that operation.
- `speak` gives `data.reason: "plan_unconfirmed"` when Vois Studio cannot examine the paid plan. If a phrase fails after the session starts, `speak` stops with exit code 5 and "N phrase(s) failed: <message>". The skill does a license step only for a license message.
- `license deactivate` gives `replacementPreserved` in its JSON result. The skill gives the five error messages of `license deactivate`, and what to do for each message. For a deactivation that is not complete, the user selects "Try again" in Vois Studio. The skill does not deactivate again without new approval.
- While a deactivation is not complete, the text output of `license status` does not show "No license activated". The JSON output does not change.
- `speaker create --color` has no default value. Without `--color`, a stored speaker keeps its color, and a new speaker gets indigo. If the script has a speaker with the same name, `speaker create` changes that speaker and does not add a second speaker.
- An output path that has a file where a folder must be gives `-32602` and exit code 1. If Vois Studio cannot make an output folder because the system does not give permission, the message tells the user to select a different folder. For `tts generate` and the export commands that write audio, the exit code is 6. For `rss generate` and `pronunciation export`, it is 1. `tts batch-file` stops with exit code 5 for the lines that fail, as before.
- The pricing links in the changed skills, and in direct-a-voice, fix-pronunciation and write-for-voice, have the tags of this repository.
- The other changed skills are ad-voiceover, audiobook-chapters, clone-with-consent, direct-a-voice, explainer-voiceover, faceless-short, fix-pronunciation, game-barks, hyperframes-voiceover, localize-audio, podcast-episode, remotion-voiceover and write-for-voice. The plugin is 0.2.2.

## 0.2.1

The `vois-cli` skill (0.2.1) agrees with Vois Studio 2.6.4. Vois Studio 2.6.4 adds no commands, flags, JSON fields, exit codes or `data.reason` values. These messages and these rules changed:

- An output path that gives a data folder of Vois Studio a different name stops the command. Examples are a network share, a mapped drive, a bind mount and a link two or more folders below a data folder. A `..` directly after a link can stop the command. This occurs when the folder above the link target is not the folder above the link. The message is "'output' must not contain '..'. Give the full path."
- When the system does not let Vois Studio use an output folder that is there, the message tells the user to select a different folder. On macOS, it also tells the user to give access in System Settings > Privacy & Security > Files and Folders.
- When Fast is the selected engine of the app, `script generate` stops before it generates a line in a language that Fast does not speak.
- Vois Studio can find the language of a script from its characters, for example Thai or Japanese. Then `script generate --language auto` gives a short line in Latin characters its own language, or English.
- When a part of a line is not clean after the usual repair, Vois Studio tries the part a maximum of two more times. This occurs on Expressive, Fast, Multilingual and Craft, and on Omni with `--seed`. If the part is not clean at the end, the error message can give the number of the sentence.
- vois-cli and `service start` operate on Windows when the computer does not have the Microsoft Visual C++ runtime.
