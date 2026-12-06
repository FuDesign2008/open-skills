## MODIFIED Requirements

### Requirement: fast-download SHALL probe Range support before multi-connection HTTP(S)

For HTTP(S) URLs the agent MUST probe with a small Range request using GET that discards the body (e.g. bytes 0–0) and confirm **206** plus `Content-Range` before raising per-server connections. HEAD MAY be used as an optional pre-check for `Accept-Ranges`, but MUST NOT alone decide multi-connection: if HEAD fails or is non-conclusive, the agent MUST fall back to the GET Range probe before choosing `-x1 -s1`. Without usable byte ranges the agent MUST run `aria2c` with `-x1 -s1` (or equivalent single-connection settings).

#### Scenario: Range supported

- **WHEN** the probe shows `Accept-Ranges: bytes` and a 206 Partial Content response
- **THEN** the agent may use multi-connection settings (default tune: `-c -x 8 -s 8 -k 1M`, lower on 429 or short-lived signed URLs)

#### Scenario: Range unsupported

- **WHEN** the probe lacks Accept-Ranges or Range returns a full 200 body
- **THEN** the agent uses single-connection aria2c and does not claim multi-connection speedup

### Requirement: fast-download SHALL keep secrets off shell command lines

Cookies, tokens, and passwords MUST NOT appear as plaintext argv in shell history or agent-visible command strings. When auth is required, the agent MUST supply credentials via a mode-restricted aria2 config (`--conf-path` with `header=` lines) and/or `--load-cookies` pointing at a cookie file. The agent MUST NOT expand secrets into `--header=...` on the shell command line, and MUST NOT treat a generic “env var pasted into `--header`” or a non-existent aria2 “header file” flag as a safe channel.

#### Scenario: Authenticated URL needs header

- **WHEN** download requires an Authorization or Cookie header
- **THEN** the agent writes `header=` lines into a restricted `--conf-path` config (and/or uses `--load-cookies`) and does not embed the secret in the visible argv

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
