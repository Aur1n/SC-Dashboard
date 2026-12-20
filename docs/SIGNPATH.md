# Setting up code signing with SignPath

Steps for signing SC-Dashboard's releases with free code signing from
[SignPath Foundation](https://signpath.org). The policy is
[CODE_SIGNING.md](../CODE_SIGNING.md); the workflow side is already in place
(see [Code signing](DEVELOPMENT.md#code-signing)). SignPath's forms and menus
change from time to time, so follow their wording where it differs from this.

> **Status:** not applied yet, and not signed. Check the conditions below first;
> two of them (reputation and the ship models) are real obstacles.

- [1. SignPath Foundation's conditions](#1-signpath-foundations-conditions)
- [2. Before applying](#2-before-applying)
- [3. Applying](#3-applying)
- [4. After approval](#4-after-approval)
- [5. Releasing with signing](#5-releasing-with-signing)

## 1. SignPath Foundation's conditions

From <https://signpath.org/terms> (read December 2026; check it again before
applying, the page calls itself a draft):

- **OSI-approved license** for all components, no commercial dual-licensing.
  SC-Dashboard is MIT. Met.
- **Actively maintained, already released** in the form to be signed, and
  **documented** on its download page. Met (releases and README).
- **Verifiable reputation.** For programs people download and run, SignPath asks
  for a "certain verifiable reputation" and says it cannot sign "source code
  that nobody knows". It may decline any project. **This is the likely
  obstacle:** the repository is from November 2026 and has no stars or forks
  yet, and the upstream SpoolUp's own application was declined for the same
  reason.
- **No proprietary component.** The project may not contain non-open-source
  parts. The installer carries the ship models, which belong to Cloud Imperium
  Games. **This was the second obstacle.** The main installer now carries no
  models; they come in a separate, unsigned installer
  (`SC-Dashboard-Ships-Setup-<version>.exe`, see
  [Ship models](DEVELOPMENT.md#ship-models)). SignPath decides whether that is
  enough, so say it openly in the application.
- **You maintain all the source and build scripts.** SC-Dashboard is a fork;
  say so, and that the fork's maintainer owns every file as it stands.
- **No malware or potentially unwanted programs; no hacking tools.** The key
  sender simulates key presses. SignPath doesn't name input simulation, but
  describe it plainly (one tap, one press, game window in front, pairing code)
  so nobody has to guess.
- **Privacy, system changes, uninstall.** The privacy section of CODE_SIGNING.md
  covers the first; the installer says what it changes (firewall rule, optional
  keybind profile) and the uninstaller removes both.
- **Team:** author, reviewer and approver roles, multi-factor authentication on
  GitHub and SignPath for everyone. A single maintainer holds all roles.
- **Verifiable builds:** built by GitHub Actions on GitHub-hosted runners from
  the repository, one manual approval per release. Met by `release.yml`.
- **Attribution:** "Free code signing provided by SignPath.io, certificate by
  SignPath Foundation" on the code signing policy, and the policy linked from
  the home and download pages.
- The certificate's publisher is **SignPath Foundation**, not the maintainer.

## 2. Before applying

- Turn on **two-factor authentication** on the GitHub account in the Team
  section of CODE_SIGNING.md.
- Collect outside signs of trust: stars, forks, users, posts or videos about the
  project (Reddit, YouTube, forums). The application is judged on them.
- Decide about the ship models (section 1) and, if you go the separate-download
  way, build that first.
- Check that CODE_SIGNING.md describes what the app sends over the network.

## 3. Applying

Apply at <https://signpath.org/apply>. Answers:

| question | answer |
|---|---|
| Project name | SC-Dashboard |
| Repository | https://github.com/Aur1n/SC-Dashboard |
| Home page / download page | https://github.com/Aur1n/SC-Dashboard/releases/latest |
| License | MIT |
| Code signing policy | https://github.com/Aur1n/SC-Dashboard/blob/main/CODE_SIGNING.md |
| Build system | GitHub Actions, GitHub-hosted Windows runners (`.github/workflows/release.yml`) |
| What gets signed | `SC-Dashboard-Setup-<version>.exe`, and inside it `SC-Dashboard.exe`, `SC-DashboardServer.exe`, `native/keysender.exe`, `native/voice.exe`, `native/sound.exe` |

The description and the other texts are in the hand-over note for the owner.
Don't state anything the repository doesn't back up.

## 4. After approval

SignPath Foundation sets up an organization and invites you. Then, in SignPath:

1. **Project:** slug `sc-dashboard`, repository URL
   `https://github.com/Aur1n/SC-Dashboard`.
2. **Trusted build system:** add the predefined **GitHub.com** one and link it
   to the project, so SignPath only signs what GitHub Actions built from this
   repository.
3. **Artifact configurations:** `app` and `installer`, from
   `.signpath/artifact-configurations/app.xml` and `installer.xml`. SignPath
   also wants the product name and version fixed for open source projects: add
   them as its artifact configuration documentation describes.
4. **Signing policy:** `release-signing`, with the certificate SignPath
   Foundation provides, **Use approval process** on, you as approver, and the
   origin restricted to the `main` branch.
5. **CI user:** create one, make it a **submitter** of `release-signing`, and
   create its **API token** (shown once).

Then on GitHub, in **Settings** → **Secrets and variables** → **Actions**:

6. Secret **`SIGNPATH_API_TOKEN`**: the CI user's token. Paste it yourself; no
   one else needs to see it.
7. Variable **`SIGNPATH_ORGANIZATION_ID`**: from SignPath's organization
   settings.
8. Only if you chose other slugs than `sc-dashboard` and `release-signing`:
   `SIGNPATH_PROJECT_SLUG` and `SIGNPATH_POLICY_SLUG`.

Try it with **Actions** → **Release** → **Run workflow** *without* **Publish**:
that build is not signed (only releases are). To test signing with no release,
use a throwaway tag only if the owner agrees.

## 5. Releasing with signing

Release as usual (a version tag, or **Run workflow** with **Publish** ticked).
The run stops twice to wait for you:

1. **The app files:** a request for `app`. Check it comes from the Release
   workflow on `main`, and approve it.
2. **The installer:** a second request, for `installer`. Approve it too.

Each request waits up to an hour; if it runs out, nothing is published and you
can run the workflow again.

Once signing works, update the README's and the website's "unknown publisher"
answers, add the attribution line and the link to CODE_SIGNING.md to the README,
and change the status note in CODE_SIGNING.md.
