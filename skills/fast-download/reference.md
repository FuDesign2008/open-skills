# fast-download reference

Lean command templates and probes. Paths and URLs in examples use `example.com` placeholders only.

## Decision tree

```
aria2c on PATH? ─no→ print install table → STOP
       │
       yes
       │
output path known? ─no→ ask user
       │
exists? ─yes→ confirm resume / rename / abort
       │
classify input
       ├─ magnet or .torrent → BT template (quote magnet)
       ├─ http(s) or ftp → Range probe
       │       ├─ Accept-Ranges + 206 → multi (-x8 -s8 default; -x4 on 429/signed URL)
       │       └─ no Range or 200 on Range → -x1 -s1
       └─ Jira / unpack / HTML research / cleanup → other skills (see SKILL.md Boundaries)
       │
run foreground aria2c (-c resume when continuing)
       │
digest known? → --checksum= or post-verify
       │
report path, size, checksum, connection mode
```

## Install {#install}

| Platform | Command |
|----------|---------|
| macOS | `brew install aria2` |
| Debian/Ubuntu | `sudo apt install aria2` |
| Fedora/RHEL | `sudo dnf install aria2` |
| Windows (primary) | `winget install -e --id aria2.aria2` |
| Windows (fallback) | `scoop install aria2` · `choco install aria2` · official `aria2-*-win-64bit-build*.zip` from GitHub Releases (add folder with `aria2c.exe` to user Path) |

Verify:

- Unix: `command -v aria2c` then `aria2c -v`
- Windows PowerShell: `Get-Command aria2c` then `aria2c --version`

After winget/scoop/choco, **open a new terminal** so PATH picks up `aria2c` / `aria2c.exe`.

## HTTP Range probe {#http-range-probe}

Primary probe is **GET** with a tiny Range (discard body). HEAD is optional only; if HEAD fails or is inconclusive, still run GET before choosing single-connection. Do not put auth secrets on the curl argv — use the same restricted conf/`--load-cookies` path as aria2 when the URL needs auth.

**Unix:**

```bash
# Optional pre-check
curl -sI "https://cdn.example.com/large.iso"

# Required: GET tiny Range — expect 206 + Content-Range in headers
curl -s -D - -o /dev/null -H "Range: bytes=0-0" "https://cdn.example.com/large.iso"
```

**Windows PowerShell** (use `curl.exe`, not the `curl` alias):

```powershell
curl.exe -sI "https://cdn.example.com/large.iso"
curl.exe -s -D - -o NUL -H "Range: bytes=0-0" "https://cdn.example.com/large.iso"
```

| Probe result | aria2 connection flags |
|--------------|-------------------------|
| `Accept-Ranges: bytes` and GET Range returns 206 | Default `-x 8 -s 8 -k 1M`; use `-x 4 -s 4` after 429 or short-lived signed query URLs |
| No Accept-Ranges, or Range returns 200 full body | `-x 1 -s 1` |

## Command templates

Variables: `<dir>` = parent directory, `<filename>` = output basename, `<url>` = source URL.

### HTTP multi-connection (after successful Range probe)

```bash
aria2c -c -x 8 -s 8 -k 1M -d "<dir>" -o "<filename>" "<url>"
```

### HTTP single-connection (no Range)

```bash
aria2c -c -x 1 -s 1 -d "<dir>" -o "<filename>" "<url>"
```

### HTTP conservative multi (429 or signed URL)

```bash
aria2c -c -x 4 -s 4 -k 1M -d "<dir>" -o "<filename>" "<url>"
```

### Checksum (SHA-256 example)

```bash
aria2c -c -x 8 -s 8 -k 1M \
  --checksum=sha-256=<hex-digest> \
  -d "<dir>" -o "<filename>" "<url>"
```

If `--checksum` is unsupported for the algo, download then verify with the platform `shasum -a 256` / `sha256sum` and compare to the known digest.

### Auth without secrets in argv

Write a mode-`600` aria2 config that holds headers (not echoed into the shell command), then point aria2 at it:

```bash
# /tmp/aria2-job.conf  (chmod 600) example lines:
# header=Authorization: Bearer <token>
# header=Cookie: session=<value>

aria2c --conf-path="/tmp/aria2-job.conf" -c -x 8 -s 8 -k 1M \
  -d "<dir>" -o "<filename>" "<url>"
```

Cookie jar alternative: `--load-cookies="/path/to/cookies.txt"` (file mode restricted). Delete the conf/cookie file after the run. Do **not** expand tokens into `--header=...` on a command line that lands in shell history or agent logs.

### Multi-mirror (same output)

```bash
aria2c -c -x 8 -s 8 -k 1M -d "<dir>" -o "<filename>" \
  "https://mirror-a.example.com/file.bin" \
  "https://mirror-b.example.com/file.bin"
```

### BitTorrent — magnet (must quote)

```bash
aria2c -c -d "<outdir>" "magnet:?xt=urn:btih:…&dn=example"
```

PowerShell (same quoting; `&` must stay inside the quotes):

```powershell
aria2c -c -d "$env:USERPROFILE\Downloads\torrents" "magnet:?xt=urn:btih:…&dn=example"
```

cmd.exe: keep the magnet in double quotes; if you wrap via `.cmd` scripts, nest quotes so `&` is not parsed by cmd.

### BitTorrent — `.torrent` file

```bash
aria2c -c -d "<outdir>" "/path/to/example.torrent"
```

### Metalink (optional)

When the user supplies a `.metalink` or metalink URL, aria2 can fetch mirrors and checksums from the metalink document:

```bash
aria2c -c -x 8 -s 8 -k 1M -d "<dir>" "https://dist.example.com/release.metalink"
```

HTTP direct URL + manual probe remains the primary path when both are available.

## Pitfalls

| Situation | What to do |
|-----------|------------|
| Server ignores Range but allows parallel GETs | Still use `-x1 -s1`; extra connections often waste bandwidth or trigger bans |
| 429 or rate-limit headers | Back off to `-x4 -s4` or single connection; avoid hammering |
| Signed URL expires mid-download | Prefer `-c` resume with a fresh URL from the user if the signature rotates |
| Magnet without quoted `&` in shell | Always double-quote the full magnet URI (especially PowerShell / cmd) |
| Existing file, no `-c` | User must choose resume, new name, or overwrite policy before run |
| Checksum mismatch | Report failure; do not mark complete; partial file may remain for retry |
| Windows: `aria2c` not found right after install | Open a new terminal; re-run `Get-Command aria2c` |
| Windows: path with spaces | Quote `-d` / `-o` / `--conf-path`, e.g. `-d "C:\My Downloads"` |
| Windows: long paths / deep torrents (error 16) | Use a short `-d` root; avoid deeply nested output trees |
| Windows official mingw build | No `--daemon` (this skill is foreground-only anyway); TLS 1.3 may be unavailable (HTTPS via TLS 1.2 is fine) |