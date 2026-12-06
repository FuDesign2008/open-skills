# fast-download Specification

## Purpose
Provide an agent-invocable procedure to download large or bandwidth-sensitive files quickly and recoverably via aria2c, with Range probing, explicit land/checksum/safety rules, a BT secondary path, and clear routing away from Jira attachments, unpack, web research, and session cleanup.

## Requirements

### Requirement: fast-download SHALL run on accelerated or large-file download requests

`fast-download` MUST run when the user asks for fast download, large-file download, download acceleration, aria2 download, torrent/magnet download, or equivalent Chinese triggers. The skill MUST be `user-invocable: true`.

#### Scenario: Explicit fast download

- **WHEN** the user says 「快速下载」 / 「下载大文件」 / 「加速下载」 or "fast download" / "download large file" with a URL or torrent
- **THEN** the agent follows this capability instead of inventing an ad-hoc curl-only flow

#### Scenario: Magnet or torrent request

- **WHEN** the user says 「下种子」 / 「磁力下载」 or provides a magnet / `.torrent`
- **THEN** the agent uses the BT secondary path under this skill

### Requirement: fast-download SHALL default to execute and allow advice-only

On trigger the agent MUST execute the download by default. When the user asks for advice only, or the environment cannot run installs/commands, the agent MUST return the selected command template and stop without claiming the file landed.

#### Scenario: Default execute

- **WHEN** the user provides a URL and an output path without asking for advice only
- **THEN** the agent runs aria2c (after probe and install check) and reports the landed path

#### Scenario: Advice-only

- **WHEN** the user asks only for the recommended command or parameters
- **THEN** the agent outputs the template and does not claim a completed download

### Requirement: fast-download SHALL use aria2c exclusively as the download engine

The agent MUST use `aria2c` for all download execution under this skill. If `aria2c` is missing, the agent MUST print platform install commands for the detected OS — macOS (`brew install aria2`), Linux (`apt`/`dnf install aria2`), Windows (`winget install -e --id aria2.aria2`, with scoop/choco/official ZIP as documented fallbacks) — and stop. The agent MUST NOT silently switch to wget2, axel, curl, or mwget.

#### Scenario: aria2 present

- **WHEN** a platform-appropriate PATH check finds `aria2c` (Unix: `command -v aria2c`; Windows PowerShell: `Get-Command aria2c`)
- **THEN** the agent proceeds with aria2c for the chosen path

#### Scenario: aria2 missing

- **WHEN** `aria2c` is not on PATH
- **THEN** the agent prints install commands for the detected OS (macOS brew, Linux apt/dnf, Windows winget with documented fallbacks) and stops without invoking another downloader

### Requirement: fast-download SHALL probe Range support before multi-connection HTTP(S)

For HTTP(S) URLs the agent MUST probe with a small Range request using GET that discards the body (e.g. bytes 0–0) and confirm **206** plus `Content-Range` before raising per-server connections. HEAD MAY be used as an optional pre-check for `Accept-Ranges`, but MUST NOT alone decide multi-connection: if HEAD fails or is non-conclusive, the agent MUST fall back to the GET Range probe before choosing `-x1 -s1`. Without usable byte ranges the agent MUST run `aria2c` with `-x1 -s1` (or equivalent single-connection settings).

#### Scenario: Range supported

- **WHEN** the probe shows `Accept-Ranges: bytes` and a 206 Partial Content response
- **THEN** the agent may use multi-connection settings (default tune: `-c -x 8 -s 8 -k 1M`, lower on 429 or short-lived signed URLs)

#### Scenario: Range unsupported

- **WHEN** the probe lacks Accept-Ranges or Range returns a full 200 body
- **THEN** the agent uses single-connection aria2c and does not claim multi-connection speedup

### Requirement: fast-download SHALL require an explicit output path

Before starting a download the agent MUST have an explicit output file path from the user or a confirmed default. If none is given, the agent MUST ask. The agent MUST NOT overwrite an existing file without confirmation.

#### Scenario: Path missing

- **WHEN** the user gives a URL but no output path
- **THEN** the agent asks for the path before running aria2c

#### Scenario: Path collision

- **WHEN** the target path already exists
- **THEN** the agent asks whether to resume, rename, or abort before writing

### Requirement: fast-download SHALL checksum when a digest is known

When the user or source provides a digest (e.g. SHA-256), the agent MUST pass it to aria2 (`--checksum=`) or verify after download and MUST NOT claim success if verification fails.

#### Scenario: Digest provided

- **WHEN** a SHA-256 (or supported) digest is known for the artifact
- **THEN** the agent verifies before reporting success

#### Scenario: No digest

- **WHEN** no digest is available
- **THEN** the agent may complete on successful aria2 exit and reports that checksum was skipped

### Requirement: fast-download SHALL keep secrets off shell command lines

Cookies, tokens, and passwords MUST NOT appear as plaintext argv in shell history or agent-visible command strings. When auth is required, the agent MUST supply credentials via a mode-restricted aria2 config (`--conf-path` with `header=` lines) and/or `--load-cookies` pointing at a cookie file. The agent MUST NOT expand secrets into `--header=...` on the shell command line, and MUST NOT treat a generic “env var pasted into `--header`” or a non-existent aria2 “header file” flag as a safe channel.

#### Scenario: Authenticated URL needs header

- **WHEN** download requires an Authorization or Cookie header
- **THEN** the agent writes `header=` lines into a restricted `--conf-path` config (and/or uses `--load-cookies`) and does not embed the secret in the visible argv

### Requirement: fast-download SHALL run aria2c in the foreground for v1

Downloads MUST run as a foreground one-shot `aria2c` process. The agent MUST NOT start aria2 daemon or JSON-RPC for v1 of this skill.

#### Scenario: Long download

- **WHEN** the file is large and takes minutes
- **THEN** the agent still runs foreground aria2c and waits for completion or failure exit code

### Requirement: fast-download SHALL offer a BT secondary path

When the input is a magnet URI or `.torrent` file, the agent MUST use aria2c's BitTorrent mode (quoted magnet). Metalink MAY be documented in reference; HTTP remains the primary path.

#### Scenario: Magnet input

- **WHEN** the user supplies a magnet URI
- **THEN** the agent runs aria2c with the URI quoted and an explicit output directory or name as applicable

### Requirement: fast-download SHALL NOT own adjacent workflows

The agent MUST route Jira attachment download to `jira-read`, unpack/extract of an already-local archive or image to `unbox-anything`, HTML/page research fetches to `effective-web-research`, and temporary download cleanup to `session-cleanup`.

#### Scenario: Jira attachment

- **WHEN** the user asks to download a Jira issue attachment
- **THEN** the agent uses `jira-read` instead of this skill

#### Scenario: Unpack after download

- **WHEN** the file has already landed and the user wants contents extracted
- **THEN** the agent uses `unbox-anything` rather than extending this skill into unpack logic

### Requirement: fast-download SHALL treat Windows as a first-class platform

macOS, Linux, and Windows MUST be supported equally for install hints, PATH detection, foreground aria2c execution, Range probes, and command templates. On Windows the agent MUST prefer PowerShell-safe quoting for magnets and paths containing spaces or `&`, MUST use `curl.exe` (not the `curl` alias to Invoke-WebRequest) for probe templates, and MUST document that a new terminal may be required after install for PATH refresh.

#### Scenario: Windows install hint

- **WHEN** aria2c is missing on Windows
- **THEN** the primary install hint is `winget install -e --id aria2.aria2` (fallbacks may be listed)

#### Scenario: PowerShell magnet quoting

- **WHEN** the agent runs a magnet download on Windows PowerShell
- **THEN** the full magnet URI is passed as one quoted argument so `&` is not interpreted by the shell

#### Scenario: PowerShell Range probe

- **WHEN** the agent probes Range support on Windows PowerShell
- **THEN** the probe commands use `curl.exe` with a GET tiny-Range pattern equivalent to the Unix template
