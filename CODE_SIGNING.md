# Code signing policy

> **Status:** SC-Dashboard's releases are **not code-signed yet**, so Windows
> shows an "unknown publisher" warning (see Troubleshooting in the README). The
> project is applying for free code signing from
> [SignPath Foundation](https://signpath.org). This page is the policy the
> project will follow once signing is granted; nothing here is in effect before
> that. Each release lists its installer's SHA-256 checksum, so you can check a
> download either way.

Once granted, this attribution applies:

> Free code signing provided by [SignPath.io](https://signpath.io), certificate
> by [SignPath Foundation](https://signpath.org).

## Where the project comes from

SC-Dashboard is a fork of [SpoolUp](https://github.com/xattribution/SpoolUp)
(MIT license, copyright nodieCode and xattribution; the license text is in
[LICENSE](LICENSE)). The fork is developed and maintained by
[Aur1n](https://github.com/Aur1n), who owns every source file and build script
in this repository as it stands. It has its own releases and version numbers,
and it is not affiliated with, or signed by, the upstream project.

## What is signed

Only the Windows files that this repository builds, from its own source:

- `SC-Dashboard-Setup-<version>.exe`, the installer
- `SC-Dashboard.exe`, the app window (`native/launcher.cs`)
- `SC-DashboardServer.exe`, the server (`server.js` and the files in `public/`,
  `layouts/` and `keybinds/`, packed with the Node.js runtime)
- `native/keysender.exe`, the key sender (`native/keysender.cs`)
- `native/voice.exe`, the voice listener (`native/voice.cs`)
- `native/sound.exe`, the sound player (`native/sound.cs`)

Not covered by the signature, and not part of what the project signs for:

- The Node.js runtime inside `SC-DashboardServer.exe` is upstream open source
  software (MIT, with its bundled libraries' licenses in
  `THIRD-PARTY-NOTICES.txt`).
- **Ship models.** The hologram and top-down pictures of the game's ships are
  made from Star Citizen's own files, so they belong to Cloud Imperium Games.
  They are not in this repository. Releases that are signed carry no ship
  models; they are a separate download (see
  [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#ship-models)).

## How a signed release is made

Releases are built only by the **Release** workflow
(`.github/workflows/release.yml`) on GitHub-hosted runners, from this
repository's `main` branch, when a release is published (a version tag, or the
workflow run by hand with **Publish**). Test builds and anything built on a
personal computer are never signed. Every signing request waits in SignPath for
an approver, who checks that it comes from the Release workflow on `main`.

## Team

SC-Dashboard has one maintainer. All roles are held by that person:

- Authors and committers: [Aur1n](https://github.com/Aur1n)
- Reviewers: [Aur1n](https://github.com/Aur1n), who reviews every change from
  anyone else before it is merged
- Approvers: [Aur1n](https://github.com/Aur1n)

The maintainer uses multi-factor authentication on GitHub and SignPath.

## What the software does, and does not do

SC-Dashboard turns a tablet or phone into a control panel for Star Citizen. When
a button on the tablet is tapped, the app on the PC presses that button's key or
key combination once, with Windows' `SendInput`. It does not read or write the
game's memory or inject code into it; the only process information it asks
Windows for is which window is in front. By default it only presses keys while
the game is that window, and a device needs the pairing code to connect.

- It reads the player's keybinds and the game's `Game.log` (read only), and
  reads the game's local telemetry stream (read only) for the deck's lights.
- When the player asks during setup, it copies a keybind profile into the game's
  folder, and it adds a Windows Firewall rule for private networks only. Both are
  removed by the uninstaller.

## Privacy

SC-Dashboard doesn't collect or send any personal data, and it has no accounts,
ads or tracking. It does not transfer information to other networked systems
unless the person using it asks for it. Its network use is:

- **Your home network:** it serves the deck to tablets and phones on your
  network. Only devices with the pairing code can press keys.
- **Update checks:** the app window asks GitHub
  (`api.github.com/repos/Aur1n/SC-Dashboard/releases/latest`) whether there's a
  newer version, when it starts and once a day. Untick **Check for updates
  automatically** to turn this off. Updates download only when you click
  **Update now**.
- **Fonts:** the tablet's browser loads the theme fonts from Google Fonts.

Fan project. Not affiliated with or endorsed by Cloud Imperium Games.
