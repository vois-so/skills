# Changelog

## 0.2.1

The `vois-cli` skill (0.2.1) agrees with Vois Studio 2.6.4. Vois Studio 2.6.4 adds no commands, flags, JSON fields, exit codes or `data.reason` values. These messages and these rules changed:

- An output path that gives a data folder of Vois Studio a different name stops the command. Examples are a network share, a mapped drive, a bind mount and a link two or more folders below a data folder. A `..` directly after a link to a different folder stops the command with "'output' must not contain '..'. Give the full path."
- When the system does not let Vois Studio use the folder of an output path, the message tells the user to select a different folder. On macOS, it also tells the user to give access in System Settings > Privacy & Security > Files and Folders.
- When Fast is the selected engine of the app, `script generate` stops before it generates a line in a language that Fast does not speak.
- In a script with characters that are not Latin, `script generate --language auto` gives a short line in Latin characters its own language, or English.
- When a part of a line does not generate cleanly, the error message gives the number of the sentence.
- vois-cli and `service start` operate on Windows when the computer does not have the Microsoft Visual C++ runtime.
