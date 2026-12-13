# Errors and recovery

With `--format json`, an error is a JSON object on stderr:

```json
{"error": {"code": -32603, "data": {"reason": "incompatible_voice"}, "message": "TTS generation failed: This voice is available only with Sonic."}}
```

Read `data.reason` first. It sets the exit code before `code` does.

## Values of `data.reason`

| `data.reason` | Exit code | What to do |
|---|---|---|
| `language_uncertain` | 64 | Add `--language` with the language of the text. |
| `audio_too_short` | 64 | The export has less than 5 seconds of audio. Put more lines together. Do not add silence to hide an empty file. |
| `cancelled` | 130 | Someone canceled the task. Do not start it again if the user does not tell you to. |
| `package_unavailable` | 13 | `data.package` gives the engine package. It is not available at this time. Use a different engine. |
| `near_silent` | 5 | The audio of the line is almost silent, so Vois Studio did not keep it. Make the line longer, or select a different voice. |
| `take_superseded`, `take_not_recorded` | 5 | The line does not have the new take. Generate the line again. If the error text has a storage code (below), correct the disk first. |
| `voice_not_found` | 4 | 2.6.3+. The voice ID does not identify a voice. This occurs in `tts generate`, `script generate`, `speaker create` and `speaker update`. An ID that no voice source knows, for example `sophia`, gives `voice_not_found` on all engines. On Sonic, the ID of a library, catalog or cloned voice, or of a voice from Voice Design, gives `incompatible_voice` (exit 1). This also occurs when Vois Studio does not have that voice. Use `voice list --source all --format json`, then use a correct ID. Do not try the same ID again. |
| `incompatible_voice` | 1 | The engine cannot speak this voice, for example a Sonic voice with `--engine fast`. In 2.6.3 and after, a library voice with `--engine sonic` also gives `incompatible_voice`. Select a voice that has the engine in `supported_engines`. |
| `package_not_installed` | 1 | 2.6.3+. This computer does not have the engine (or a Fast language), for example `--engine omni` without Omni. Get approval, then use `model download --model <engine>`. Then try again. |
| `speaker_not_in_script` | 1 | 2.6.3+. `speaker create` stops and does not add the speaker, because the script text does not have the speaker tag of that speaker. A speaker tag in a code block does not count. First, write the speaker tag in the script with `script update`, for example `[Host]: Hello.`. Then do the command again. The names must be the same, with the same capital letters. |
| `script_text_unclassified` | 1 | 2.6.3+. `speaker create` stops and does not add the speaker, because Vois Studio cannot read the speaker tags in the script text. Do not write the script text again with `script update`, because this can delete parts of the script. Tell the user to open the script in Vois Studio and add the speaker there. |
| `code_block_needs_editor` | 1 | 2.6.3+. `script update` stops and does not write the text, because the text adds a code block (text between two lines of three backticks) to a script with recorded lines. A recorded line has audio, a take or a clip on the timeline, or a lock. A code block with the same lines and line number as a code block of the script (in the `script get` text) is not new. Thus, a line that you add or remove above a code block also gives this error. Do not send the text again. Tell the user to make the change in the script editor of Vois Studio. |
| `plan_unconfirmed` | 7 | Vois Studio cannot examine the paid plan online. Show the message of the error to the user as it is. Do not show a purchase link, and do not tell the user to get a license. The message tells the user to connect to the internet. Then try again one time. In 2.6.5 and after, `speak` also gives this value. Refer to "License refusals of `speak`" below. |

## JSON-RPC codes

If there is no `data.reason` in this list, the `code` sets the exit code.

| `code` | Exit code | Meaning |
|---|---|---|
| -32002 | 4 | Not found. `data.resource` gives the item. In 2.6.3 and after, a project or script ID that is not in the database in `project get`, `project update` or `script get` also gives this code. |
| -32003 | 5 | The generation fails. |
| -32004 | 6 | The export fails. In 2.6.3 and after, a command that writes audio to a file can stop with this code after the user restores a backup. The message tells you to validate the license again. Tell the user to open Vois Studio, or to use `license status` while the computer is online. Then do the command again. `tts batch-file` stops with exit code 5 in this condition. In 2.6.5 and after, this code also occurs when the system does not let Vois Studio make the output folder. Refer to "Output paths" below. In 2.7.0 and after, an `--input` file with a sample rate of more than 768 kHz also gives this code, with the message "Unsupported sample rate". |
| -32005 | 7 | A license is necessary. `data.feature` gives the function, for example `cli`, `cli_subscription`, `voice_design` or `agent_speech`. For `agent_speech`, refer to "License refusals of `speak`" below. |
| -32006 | 8 | The quota is full. |
| -32007 | 10 | The Sonic queue is full. |
| -32008 | 11 | Not sufficient free memory to start Sonic, in `speak` or `tts generate --engine sonic`. The message starts with "Not enough free memory to start Sonic beside the active engine". Vois Studio 2.7.0 does not change this message. Vois Studio does not use a different engine. |
| -32009 | 7 | A `speak` session tried to get a file. `speak` only plays the voice. |
| -32602 | 1 | A parameter is not correct. Read the message. In 2.6.3 and after, an output path in a data folder of Vois Studio also gives this code. In 2.6.4 and after, a different name of a data folder also gives this code. In 2.6.5 and after, a file where a folder of the output path must be also gives this code. Refer to "Output paths" below. |
| Other | 1 | General error. Read the message. In 2.7.0 and after, `voice clone` with audio that has a sample rate of more than 768 kHz also gives this code. The message tells the user to use audio with a sample rate of 768 kHz or lower. A memory refusal of Fast, Expressive, Multilingual, Omni or Craft also gives this code (`-32603`). Sonic in `script generate` and `model switch` also gives this code. In 2.7.0 and after, the message has "There is not sufficient free memory to load the <engine> engine". Before 2.7.0, it started with "Not enough free memory to load the <engine> engine". For Fast, Expressive and Multilingual, `model switch` gives "insufficient memory" in the message. If the engine runs out of memory after it starts, the message has "insufficient available memory". |

## License refusals of `speak`

If `speak` cannot start because of the license, the code is `-32005`, the exit code is 7 and `data.feature` is `agent_speech`. Read `data.reason`:

| `data.reason` | Message | What to do |
|---|---|---|
| None | "Agent speech needs a valid Vois Studio license. Register in Vois Studio or run 'vois-cli license activate'." | Vois Studio has no license that it accepts. Use `status` and do the step for its `next_action`. For `register`, read `license status` first. |
| `plan_unconfirmed` | "Vois Studio couldn't confirm your paid plan. Connect to the internet and retry." | Show the message as it is. Do not tell the user to get or activate a license, or to buy a plan. |

- `data.reason: "plan_unconfirmed"` is in Vois Studio 2.6.5 and after. Before 2.6.5, a paid plan that Vois Studio could not examine gave the message with no `data.reason`. Then use `status`: `next_action` is `connect_and_retry`.
- These refusals occur when the session starts. If the license stops after the session starts, Vois Studio does not speak the next phrase. Then `speak` stops with exit code 5 and the message "N phrase(s) failed: <message>". This error has no `data.reason`. The text after "failed:" is the same text as for exit code 7. Do the same step as for that text.

## Output paths

In Vois Studio 2.6.3 and after, vois-cli does not write a file in a data folder of Vois Studio. This applies to `tts generate`, `tts silence`, `tts generate-voice-design`, `tts batch-file`, `export audio`, `export mp3`, `export with-profile`, `export compile-script --output`, `export compile-project --output`, `rss generate` and `pronunciation export`. vois-cli also refuses a link to a data folder.

- The command stops with exit code 1 and the code `-32602`. The message is "'output' is inside a folder of Vois Studio. Choose a path outside the Vois Studio data folders." There is no `data.reason`.
- `tts batch-file` refuses each line and stops with exit code 5.
- Vois Studio does not write the file and does not make a folder.
- Do not try the same path again. Use an absolute path in a folder of the user, for example `/Users/me/audio/`.

In Vois Studio 2.6.4 and after, vois-cli also refuses a different name of a data folder:

- A network share or a mapped drive of a data folder, for example `\\localhost\C$\...` on Windows.
- A bind mount of a data folder, and the `/System/Volumes/Data/...` name of a data folder on macOS.
- A path through a link that is two or more folders below a data folder. This also applies to `--output-dir` of `tts batch-file`.

The error and the exit codes are the same as above. In 2.6.4 and after, vois-cli sends a link in a path as you write it. A `..` directly after a link can stop the command with `-32602`. This occurs when the folder above the link target is not the folder above the link. The message is "'output' must not contain '..'. Give the full path." Write the full path with no `..`.

In Vois Studio 2.6.4 and after, the system can refuse access to an output folder that is there. Then the message tells the user what to do. On macOS, this occurs, for example, with Desktop or Documents before the user gives access to Vois Studio.

- On macOS, the message is "Vois Studio cannot write to this folder. Select a different folder, or give access to this folder in System Settings > Privacy & Security > Files and Folders."
- On Windows, the message is "Vois Studio cannot write to this folder. Select a different folder."
- This applies to `--output` of `tts generate`, `tts silence`, `export audio`, `export mp3`, `export with-profile`, `rss generate` and `pronunciation export`.
- It also applies to `--output-dir` of `tts batch-file`. `tts batch-file` refuses each line and stops with exit code 5.
- The error code and the exit code do not change. Before 2.6.4, the message told you to select the folder in a dialog, or showed only the system error, for example "Permission denied".
- Tell the user to give Vois Studio access to the folder, or use a different folder. Do not try the same path again before the user corrects the problem.

In Vois Studio 2.6.5 and after, two more problems with an output path have their own errors. Before 2.6.5, the two problems gave `-32603` "Failed to create output directory: ..." with exit code 1. `tts batch-file` is different: it refuses each line that it cannot write and stops with exit code 5, before 2.6.5 and after.

1. A file is where a folder of the path must be. An example is a Finder alias of a folder on macOS.
   - The command stops with exit code 1 and the code `-32602`. The message is "This path has a file where a folder must be. Select a different folder."
   - Vois Studio does not follow the alias. It does not write the output file, and it does not change the file in the path.
   - Tell the user that the path has a file at the position of a folder. Use the folder that the alias opens, or a different folder.
2. Vois Studio must make a folder of the path, and the system does not give permission. An example is a new folder in Documents on macOS before the user gives Vois Studio access to Documents.
   - The message is "Vois Studio cannot write to this folder. Select a different folder." On macOS, the message also tells the user to give access in System Settings > Privacy & Security > Files and Folders.
   - The code is the same as the code for a folder that is there and that Vois Studio cannot write to:

     | Command | Code | Exit code |
     |---|---|---|
     | `tts generate`, `tts silence`, `tts generate-voice-design`, `export audio`, `export mp3`, `export with-profile`, `export compile-script --output`, `export compile-project --output` | `-32004` | 6 |
     | `rss generate`, `pronunciation export` | `-32603` | 1 |

   - Tell the user to give Vois Studio access to the folder, or use a different folder.

For the two problems, `tts batch-file` refuses each line that it cannot write and stops with exit code 5.

Other errors when Vois Studio makes a folder do not change. For example, a new folder on a read-only disk gives `-32603` "Failed to create output directory". If the system does not give access when Vois Studio examines the folders before it makes a folder, the error stays `-32602`.

Do not try the same path again before the user corrects the problem.

## Audio that is not clean

As before, Vois Studio makes a part of a line again when its audio is not clean. In Vois Studio 2.6.4 and after, if the new audio is also not clean, Vois Studio tries again. It tries the part a maximum of two more times, each time with a different seed. This occurs on Expressive, Fast, Multilingual and Craft, and on Omni when you give `--seed`. Sonic does not try again.

If the part is not clean at the end, `tts generate` can stop with one of these two messages. Each has the code `-32603`, exit code 1 and no `data.reason`:

- "TTS generation failed: Vois Studio could not make clean audio for sentence 3 of this line. Change the words in that sentence." The number shows the sentence.
- "TTS generation failed: Part of this line couldn't be generated cleanly. Try rewording it."

The number of sentences in the line does not tell you which message comes. A line with one long sentence can also give "sentence 1".

Tell the user to change the words in the sentence that the message gives, or in the line. Then generate the line again. Do not try the same text again without a change.

If the last audio is almost silent, the error has `data.reason: "near_silent"` and exit code 5, as before. Refer to "Values of `data.reason`" above.

## Storage codes

In 2.6.3 and after, if the disk does not accept a write during a generation, the error message has a storage code before the cause. The code is `storage_failure(<type>)`, or `storage_failure(<type>,<SQLite code>)` for a database write. The type is `storage_full`, `permission_denied`, `read_only` or `io_error`. An example is `TTS generation failed: storage_failure(storage_full): take_not_recorded: ...`. The storage code does not change the exit code. Tell the user to make free space on the disk or to correct the permissions. Then try again.

## Timeouts

| Limit | Value | Exit code |
|---|---|---|
| Connect to Vois Studio | 3 seconds | 9 |
| Answer from Vois Studio | 900 seconds | 9 |

Exit code 9 shows that Vois Studio is open but did not answer.
Exit code 2 shows that Vois Studio is not open.

## Export credits on Free

Only Free with export credits uses these steps. A paid plan has no credits, and its exports have no limit.

1. If an export result has `credit_accounting_pending: true` and `retry_safe: false`, the file is complete. Do not do the export again.
2. Use `vois-cli credits sync --format json` one time.
3. Use `vois-cli status --format json`. Look at `credit_reconciliation_required` and `next_action`.
4. If `credit_reconciliation_required` is `true` or `next_action` is `contact_support`, stop. Tell the user to send an email to `support@vois.so` with the reconciliation ID, the time and the file name.
5. Do not use `credits reconcile` unless `support@vois.so` gives the ID and tells the user to accept the charge.

After an export fails, read the error and then use `status` before you try again.
If the error or `status` has `retry_safe: false`, do not try again.

With `--output -`, the export can be complete when the pipe closes before the end.
If the error data has `stdout_delivery_failed: true`, use the full file at `recovery_path`. Do not do the export again.

## Destructive commands

These commands stop with exit code 3 and delete nothing if you do not add `--force`.

| Command | What it deletes |
|---|---|
| `project delete` | The project and all its content |
| `script delete` | The script and all its audio |
| `voice clone-delete` | The cloned voice and its recording |
| `voice design-delete` | The designed voice |

Add `--force` only after the user gives approval.
With `--format json`, `license deactivate` does not operate without `--yes`. Get approval before you add `--yes`.

## Deactivate a license

In Vois Studio 2.6.5 and after, `license deactivate` can stop with one of these messages. The code is `-32603`, the exit code is 1 and there is no `data.reason`.

| Message | Cause |
|---|---|
| "Vois Studio cannot save the deactivation on this device. Nothing changed. Try again." | Vois Studio did not send data to the license server. The license did not change. |
| "Vois Studio cannot make sure that the license on this device is active. Connect to the internet and try again." | The license server did not answer. Vois Studio does not use the license until the server answers. |
| "The license server did not complete the deactivation of this device. Try again." | The license server refused the deactivation. |
| "The license server released this device. Vois Studio cannot remove the license file from this device. Try again." | The server released the device, but the license file is on this device. |
| "The license server released this device. Vois Studio cannot update the account data on this device. Try again." | The server released the device and Vois Studio removed the license file, but Vois Studio did not change the account data on this device. |

- Show the message to the user. For the message about the internet, tell the user to connect to the internet first.
- "Nothing changed" tells you that Vois Studio did not save a deactivation. The license stays active, and Vois Studio has no deactivation to complete. If the user wants to deactivate the license, get approval again. Then do `license deactivate` again.
- For the other four messages, a deactivation is not complete. Tell the user to select "Try again" on the "Deactivation is not complete" screen of Vois Studio. Do not do `license deactivate` again for the user. `license status` can complete the deactivation, and then a different license can be active. Then `license deactivate` removes that license.
- Before you deactivate the license that is active at this time, use `license status --format json`. Show the license to the user. Get new approval from the user.
- Until the deactivation is complete, `license status --format json` gives `access: validation_unavailable` and the same message. Show that message. Do not tell the user to get a license or to buy a plan.

## Generation stops and the cause is not clear

1. Use `status --format json`. Make sure that `next_action` is `ready`.
2. Use `model list --format json`. Make sure that the engine has `installed: true` and `available: true`.
3. Use `voice get --id <voice-id> --format json`. Make sure that the engine is in `supported_engines`.
4. Give `--language` and `--engine`.
5. Try a short test line to a new file. If the test line gives an error again, tell the user. Give the command, the exit code and the message.
