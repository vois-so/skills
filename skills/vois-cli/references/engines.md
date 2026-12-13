# Engines, languages and voices

Vois Studio has six engines. Use only these six IDs with `--engine`: `fast`, `expressive`, `multilingual`, `omni`, `sonic`, `craft`.
`model list --format json` shows if each engine is installed (`installed`), loaded (`initialized`) and on this plan (`available`).

## Languages

Count: Fast 1 (plus 4 after a download), Expressive 1, Multilingual 23, Omni 30, Sonic 31, Craft 10.
"Download" for Fast means that the language operates after `model download --model fast --language <code>`. The code is `de`, `es`, `it` or `pt`.

| Language | Fast | Expressive | Multilingual | Omni | Sonic | Craft |
|---|---|---|---|---|---|---|
| Arabic |  |  | Yes | Yes | Yes |  |
| Bulgarian |  |  |  |  | Yes |  |
| Burmese |  |  |  | Yes |  |  |
| Chinese |  |  | Yes | Yes |  | Yes |
| Croatian |  |  |  |  | Yes |  |
| Czech |  |  |  |  | Yes |  |
| Danish |  |  | Yes | Yes | Yes |  |
| Dutch |  |  | Yes | Yes | Yes |  |
| English | Yes | Yes | Yes | Yes | Yes | Yes |
| Estonian |  |  |  |  | Yes |  |
| Finnish |  |  | Yes | Yes | Yes |  |
| French |  |  | Yes | Yes | Yes | Yes |
| German | Download |  | Yes | Yes | Yes | Yes |
| Greek |  |  | Yes | Yes | Yes |  |
| Hebrew |  |  | Yes | Yes |  |  |
| Hindi |  |  | Yes | Yes | Yes |  |
| Hungarian |  |  |  |  | Yes |  |
| Indonesian |  |  |  | Yes | Yes |  |
| Italian | Download |  | Yes | Yes | Yes | Yes |
| Japanese |  |  | Yes | Yes | Yes | Yes |
| Khmer |  |  |  | Yes |  |  |
| Korean |  |  | Yes | Yes | Yes | Yes |
| Lao |  |  |  | Yes |  |  |
| Latvian |  |  |  |  | Yes |  |
| Lithuanian |  |  |  |  | Yes |  |
| Malay |  |  | Yes | Yes |  |  |
| Norwegian |  |  | Yes | Yes |  |  |
| Polish |  |  | Yes | Yes | Yes |  |
| Portuguese | Download |  | Yes | Yes | Yes | Yes |
| Romanian |  |  |  |  | Yes |  |
| Russian |  |  | Yes | Yes | Yes | Yes |
| Slovak |  |  |  |  | Yes |  |
| Slovenian |  |  |  |  | Yes |  |
| Spanish | Download |  | Yes | Yes | Yes | Yes |
| Swahili |  |  | Yes | Yes |  |  |
| Swedish |  |  | Yes | Yes | Yes |  |
| Tagalog |  |  |  | Yes |  |  |
| Thai |  |  |  | Yes |  |  |
| Turkish |  |  | Yes | Yes | Yes |  |
| Ukrainian |  |  |  |  | Yes |  |
| Vietnamese |  |  |  | Yes | Yes |  |

- With `--engine`, an engine that cannot speak the language stops the task. Vois Studio does not send the task to a different engine.
- In Vois Studio 2.6.4 and after, `script generate` with Fast as the selected engine of the app stops for a language that Fast does not speak. It stops before it generates a line. Fast speaks only English, German, Spanish, Italian and Portuguese. The message is "Fast does not support this language. Choose Multilingual or Omni for other languages." and the exit code is 1. A locked line does not cause this error. Before 2.6.4, Fast spoke the text as English. In 2.6.3 and after, `script generate --engine fast` and `tts generate` stop with the same message.
- `tts batch-file --engine fast` with a language that Fast does not speak does not stop at the first line. It records the error for each line and continues. At the end, it gives a summary with the numbers of the lines that have an error. The exit code is 5.
- Give the language as a name, for example `--language Hindi`.
- With `--language auto`, Vois Studio finds the language from the text. Short text, names and mixed languages can stop with exit code 64 (`language_uncertain`). Give the language for all production work.
- In Vois Studio 2.6.4 and after, `script generate --language auto` can find the language of a script from special characters, for example Thai or Japanese characters. Then a short line in Latin characters gets its own language. If Vois Studio cannot find a language for the line, the line is English. A line with no letters, for example a number, keeps the language of the script. Before 2.6.4, the short line got the language of the script. A script in Cyrillic characters, for example Russian, does not change.
- A cloned voice keeps the accent of its recording. A different language does not give it a native accent.

## Select an engine

| Use | Engine |
|---|---|
| An English draft in a short time | Fast |
| English with reaction sounds, for example a laugh or a sigh | Expressive |
| A language in the Multilingual list, with a library voice | Multilingual |
| Direction in plain words, a language that only Omni speaks, or Voice Design (Pro) | Omni |
| Built-in voices on all plans, or a language that only Sonic speaks | Sonic |
| Direction in plain words for library voices, cloned voices or designed voices in its 10 languages (Pro) | Craft |

On Subscriber and AppSumo Lifetime plans, do not select Omni or Craft. The task stops with exit code 7.

## Direction and tags

| Engine | Reaction tags in the text | `--instruct` |
|---|---|---|
| Fast | Removed | Ignored |
| Expressive | Played | Ignored |
| Multilingual | Removed | Ignored |
| Omni | Removed | Used |
| Sonic | Removed | Ignored |
| Craft | Removed | Used |

Expressive plays these nine tags only: `[laugh]`, `[chuckle]`, `[gasp]`, `[sigh]`, `[groan]`, `[cough]`, `[clear throat]`, `[sniff]`, `[shush]`.
Do not write other tags, for example `[happy]` or `[whisper]`. No engine plays them.

Rules for `--instruct` (Omni and Craft):

- Write the direction in plain words, for example `"calm and steady, a slow pace"`.
- Use less than 2,000 characters.
- Do not use brackets or parentheses.
- One command has one direction for all of its text.
- Put the direction in `--instruct`, not in the text that the voice speaks.

## Voices and engines

| Voice | Engines |
|---|---|
| Library voices | Fast, Expressive, Multilingual, Omni, Craft. Not Sonic. |
| Built-in Fast voices (`alba` and other names) | Fast only. |
| Built-in Sonic voices (`sonic_<name>`) | Sonic only. |
| Cloned voices (`cloned_<slug>`) | The engines in `supported_engines`. Not Sonic. |
| Voices from Voice Design (`designed_<slug>`) | The engines in `supported_engines`. Not Sonic. |

The `supported_engines` field of each voice in `voice list --format json` is correct for that voice. Use it.

The ten Sonic voices:

| Male | Female |
|---|---|
| `sonic_cedar` (default) | `sonic_coral` |
| `sonic_harbor` | `sonic_juniper` |
| `sonic_slate` | `sonic_meadow` |
| `sonic_ridge` | `sonic_sage` |
| `sonic_ember` | `sonic_willow` |

## Speed and adjustments for Omni

| Flag | Range | Default |
|---|---|---|
| `--speed` | 0.5 to 2.0 | 1.0 |
| `--diffusion-steps` (Omni) | 4 to 64 | 10 |
| `--guidance-scale` (Omni) | 0.5 to 5.0 | 2.0 |

More diffusion steps make the task slower.

## Download and memory

The download values are in decimal units (1 GB is 1000 MB). `model list` in Vois Studio 2.7.0 and after uses the same units.

| Engine | Download |
|---|---|
| Fast | 259.1 MB |
| Sonic | 400.2 MB |
| Expressive | 1.5 GB |
| Multilingual | 1.7 GB |
| Craft | 4.6 GB |
| Omni | 5 GB |

In Vois Studio 2.7.0 and after, Omni and Craft must have approximately this quantity of available memory. "Model quality" in Settings > Quality of Vois Studio sets the quality for the two engines.

| Engine and "Model quality" | Mac | Windows |
|---|---|---|
| Omni, "High quality" | 8 GiB | 10 GiB |
| Omni, "Efficient" | 5 GiB | 7 GiB |
| Craft, "High quality" | 6 GiB | 7 GiB |
| Craft, "Efficient" | 4 GiB | 5 GiB |

If the user does not select a quality, Vois Studio uses "High quality" on a computer with 24 GiB of memory or more. On a computer with less memory, it uses "Efficient". Before 2.7.0, Craft used approximately 9 GB of memory on a Mac and 11 GB on Windows.
If there is not sufficient memory for Omni or Craft, the command stops with exit code 1. The message has "free memory to load the". Exit code 11 is only for Sonic. Vois Studio does not use a different engine.

## Selected engine and loaded engine

- `tts generate` and `tts batch-file` use `--engine`, then `VOIS_ENGINE`, then `cli.toml`. They do not use the engine that the user selected in the app.
- `script generate` uses the engine that the user selected in the app.
- `model switch --engine <id>` loads an engine and changes the selected engine of the app. Get approval first.
- `tts_engine` in `status` and `active_engine` in `model status` show one engine in memory. It is not always the selected engine.
