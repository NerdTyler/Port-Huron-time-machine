# Port Huron diorama — case-variant redirect inspection (lane F)

Date inspected: 2026-12-23 ~17:42–17:45 EST. Read-only inspection only;
nothing on the ThinkPad was edited and no service was restarted.
SSH target and credentials redacted as `<TARGET>` throughout.

the maintainer's order: `/porthuron` also works just like `/PortHuron`.
Required: 301 any case variant `/porthuron[/...]` → `/PortHuron[/...]`,
preserving subpath and query.

## Verdict: the fix needs BOTH ingress and server.py

Neither half alone works:

- **Ingress alone** (forward case variants to the static server on
  :3020): `server.py` has no case handling and the filesystem is
  case-sensitive, so variants 404. Proven against the origin directly:
  `curl -I http://127.0.0.1:3020/porthuron` → `404 File not found`
  (same for `/porthuron/`, `/PORTHURON`,
  `/porthuron/data/manifest.json`).
- **server.py alone**: case variants never reach :3020. The tunnel
  ingress path regex is case-sensitive and only lists exact
  `PortHuron`, so `/porthuron` falls through to the next
  `argutus.party` rule → `http://localhost:3010` (Argutus Social),
  whose SPA fallback returns 200 HTML for every path. That is exactly
  the observed bug: public `/porthuron`, `/PORTHURON`, and
  `/porthuron/data/manifest.json` all return `200 text/html` (Social
  shell, `last-modified` 2026-12-16), while canonical
  `https://argutus.party/PortHuron/` returns 200 with
  `<title>Port Huron — 1:1 Diorama</title>` and
  `/PortHuron/data/manifest.json` returns `200 application/json`
  (`"package": "port-huron-corridor"`).

Proof from cloudflared's own rule tester (read-only, current config):

```
$ cloudflared tunnel --config ~/.cloudflared/config.yml ingress rule https://argutus.party/PortHuron/
Matched rule #5
	hostname: argutus.party
	path: ^/(argutara|play|craft|bluewater|island|games|ashen|kart|swu-practicer|PortHuron)(/.*)?$
	service: http://localhost:3020

$ cloudflared tunnel --config ~/.cloudflared/config.yml ingress rule https://argutus.party/porthuron/
Matched rule #6
	hostname: argutus.party
	service: http://localhost:3010
```

`/PORTHURON` likewise matches rule #6 (:3010). Current config passes
`cloudflared tunnel --config ~/.cloudflared/config.yml ingress validate`
→ `OK`.

## 1. Static server: `~/argutus-craft-site/server.py`

60 lines, stdlib only. Sibling dirs beside it: `argutara/`, `ashen/`,
`bluewater/`, `craft/`, `games/`, `island/`, `kart/`, `PortHuron/`
(with `PortHuron/index.html` and `PortHuron/data/manifest.json`),
`swu-practicer/`. Structure:

```python
import http.server, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
LEGACY_PREFIXES = ("/play", "/craft")
class Handler(http.server.SimpleHTTPRequestHandler):
    def _redirect_target(self):
        path, sep, query = self.path.partition("?")
        if path in ("/play", "/play/"):
            return "/games"
        for prefix in LEGACY_PREFIXES:
            if path == prefix or path.startswith(prefix + "/"):
                target = "/argutara" + path[len(prefix):]
                return target + (sep + query if sep else "")
        return None
    def _handle(self, head_only):
        target = self._redirect_target()
        if target is not None:
            self._is_redirect = True
            self.send_response(301)
            self.send_header("Location", target)
            self.end_headers()
            return
        ... super().do_HEAD() / super().do_GET()
    def end_headers(self): ...  # cache-control; skipped for redirects
    def do_GET(self): self._handle(False)
    def do_HEAD(self): self._handle(True)
if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("127.0.0.1", 3020), Handler).serve_forever()
```

Existing redirect patterns to match in style:

- Bare `/play` and `/play/` → 301 `/games` (note: this one **drops**
  the query string — pre-existing quirk, not part of this fix).
- Legacy prefixes `/play`, `/craft`: segment-boundary match
  (`path == prefix or path.startswith(prefix + "/")`), subpath carried
  over verbatim (`"/argutara" + path[len(prefix):]`), query preserved
  via `sep + query if sep else ""`. Verified live on origin:
  `/play/version.json?a=b` → 301 `/argutara/version.json?a=b`;
  `/craft/foo?z=9` → 301 `/argutara/foo?z=9`.
- Trailing-slash 301s come free from `SimpleHTTPRequestHandler`:
  `/PortHuron` → 301 `/PortHuron/` (query preserved:
  `/PortHuron?x=1` → `/PortHuron/?x=1`); `/games` → `/games/`.
- Redirects are 301 with a bare `Location` header, no body, and
  `end_headers` skips cache headers when `_is_redirect` is set.
  Both GET and HEAD go through `_handle`, so `curl -I` exercises the
  same path.

So the case-variant redirect belongs in `_redirect_target()`, same
shape: partition query, segment-boundary match on the first path
segment, rebuild with canonical case, re-attach query.

## 2. Service running the static server

- Unit: **`argutus-craft-site.service`** (user unit,
  `~/.config/systemd/user/argutus-craft-site.service`), active/running
  since 2026-12-23 16:16:43 EST.
- `WorkingDirectory=~/argutus-craft-site`
  (server.py also `os.chdir`s to its own dir, so cwd is belt-and-braces).
- `ExecStart=/usr/bin/python3 ~/argutus-craft-site/server.py`,
  `Restart=always`, `RestartSec=3`, `WantedBy=default.target`.
- Binds `127.0.0.1:3020` only (confirmed in `ss -tlnp`; a second,
  unrelated process also listens on port 3020 on a different interface
  — don't confuse the two; the static server is the 127.0.0.1 one).
- Restart: `systemctl --user restart argutus-craft-site.service`

Tunnel daemon: **`cloudflared-relay.service`** (system unit,
`/etc/systemd/system/cloudflared-relay.service`), active/running since
2026-12-23 17:26:23 EST, `Restart=always`, runs
`~/.local/bin/cloudflared --no-autoupdate --config ~/.cloudflared/config.yml tunnel run <TUNNEL-NAME>`.
Restart: `sudo systemctl restart cloudflared-relay.service`
(passwordless sudo verified with `sudo -n true`).

## 3. Tunnel ingress: `~/.cloudflared/config.yml`

Credentials lines (`tunnel:`, `credentials-file:`) exist at the top and
are redacted here; do not print or copy them. Ingress structure
(argutus-relevant rules, in order; several other hostname rules for
sibling subdomains precede/follow these, all `http://localhost:<port>`
except one tailnet target, redacted):

```yaml
ingress:
  # ... other hostname rules (relay/static/git/media/social subdomains) ...
  - hostname: argutus.party
    path: ^/(argutara|play|craft|bluewater|island|games|ashen|kart|swu-practicer|PortHuron)(/.*)?$
    service: http://localhost:3020
  - hostname: argutus.party
    service: http://localhost:3010        # Argutus Social, catch-all
  - hostname: social.argutus.party
    service: http://localhost:3010
  - hostname: relay.argutus.party
    service: http://localhost:7777
  - hostname: media.argutus.party
    service: http://localhost:3019
  - hostname: git.argutus.party
    service: http://localhost:7334
  - hostname: wiki.argutus.party
    service: http://localhost:3015
  - hostname: book.argutus.party
    service: http://localhost:3016
  # ... argutus.party / www / sam rules ...
  - service: http_status:404
```

Key facts:

- The :3020 path regex is **case-sensitive** (no `(?i)` anywhere) and
  lists `PortHuron` in canonical case only. `/porthuron` in any other
  case does **not** match and falls to Social on :3010. Confirmed by
  `ingress rule` above, not just by reading.
- The regex is segment-anchored (`^/(...)(/.*)?$`), so `/porthuronfoo`
  correctly does not match — the fix must keep that property.
- Making the **whole** regex case-insensitive (`(?i)` at the front)
  would also send `/PLAY`, `/BlueWater`, `/GAMES`, etc. to :3020,
  where server.py's case-sensitive legacy prefixes and the
  case-sensitive filesystem would 404 them instead of today's Social
  fallback. Scope the case-insensitivity to the `porthuron`
  alternative only: `(?i:porthuron)` (Go RE2 flag group; cloudflared
  uses RE2). The YAML plain scalar parses fine with the inner colon
  (no space after it) — verified locally with a YAML parser, and the
  regex semantics verified locally: matches `PortHuron`, `porthuron`,
  `PORTHURON/x`, `PoRtHuRoN/data/manifest.json`; rejects
  `porthuronfoo`, `PLAY`, `BlueWater`. Integrator must still run
  `ingress validate` + `ingress rule` on the patched config before
  restarting (step 4 below). Fallback if validate ever rejected the
  flag group: spell it out as
  `[Pp][Oo][Rr][Tt][Hh][Uu][Rr][Oo][Nn]`.

## 4. Collision / lane-activity check

Both files have been edited repeatedly today — integrator must
re-stat and re-read immediately before patching, and apply serialized
(not concurrently with another ingress/server lane):

- `~/argutus-craft-site/server.py`: mtime 2026-12-23 16:16:31 EST,
  2555 bytes. Backups beside it: `server.py.bak-20261223-cachefix`
  (15:30), `server.py.bak-20261223-playgames` (16:16:14),
  `server.py.bak-preargutara` (Dec 18). Stable since 16:16 as of
  17:44 check; running process started 16:16:43, i.e. current file is
  what's live.
- `~/.cloudflared/config.yml`: mtime 2026-12-23 17:25:53 EST,
  1352 bytes. Today's backups show a busy ingress lane:
  `config.yml.bak-20261223-island` + `-preargutara` (12:46),
  `-games` (14:59), `-ashen` (15:37), `-swu` (15:59),
  `-porthuron` (17:21:55 — the backup taken before `PortHuron` was
  added to the regex), `-kart` (17:25:53 — backup before `kart` was
  added, same second as current config). cloudflared restarted
  17:26:23, so current config is live. Diff vs the `-porthuron`
  backup is exactly: `kart|` and `|PortHuron` added to the :3020
  regex. **Do not patch from any older copy** — a stale config would
  silently drop `kart`/`PortHuron` routing.
- The craft-site tree itself is actively changing (bluewater/ and
  games/ files touched 17:40–17:43 during inspection), but neither
  `server.py` nor `config.yml` moved during the inspection window.
- Proposed backup names below (`-porthuron-case`) do not collide with
  any existing backup.

## 5. Proposed exact patch (integrator applies, serialized)

Order matters: patch + restart **server.py first**, verify on the
origin, **then** patch ingress + restart cloudflared. Reverse order
opens a window where variants reach an unpatched :3020 and 404.

### 5a. Backups

```sh
cp -a ~/argutus-craft-site/server.py \
      ~/argutus-craft-site/server.py.bak-20261223-porthuron-case
cp -a ~/.cloudflared/config.yml \
      ~/.cloudflared/config.yml.bak-20261223-porthuron-case
```

### 5b. server.py — add case-variant redirect in `_redirect_target()`

```diff
     def _redirect_target(self):
         path, sep, query = self.path.partition("?")
+        first, slash, rest = path[1:].partition("/")
+        if first.lower() == "porthuron" and first != "PortHuron":
+            target = "/PortHuron" + (slash + rest if slash else "")
+            return target + (sep + query if sep else "")
         if path in ("/play", "/play/"):
             return "/games"
```

Properties (logic simulated locally before proposing):

- `/porthuron` → `/PortHuron` (then existing SimpleHTTP trailing-slash
  301 → `/PortHuron/`; two hops for the bare form only)
- `/porthuron/` → `/PortHuron/`
- `/PORTHURON` → `/PortHuron`
- `/porthuron/data/manifest.json?v=1` → `/PortHuron/data/manifest.json?v=1`
- `/PoRtHuRoN/A/B?x=1&y=2` → `/PortHuron/A/B?x=1&y=2` (subpath case and
  query preserved verbatim)
- `/PortHuron`, `/PortHuron/` → no redirect from this code (canonical
  case excluded; no loop)
- `/porthuronfoo` → no redirect (first segment must equal `porthuron`
  case-insensitively, segment boundary enforced)

Optionally extend the module docstring with one line noting the
case-variant redirect; not required for function.

Syntax-check without writing bytecode, then restart and verify origin:

```sh
python3 -c "compile(open('/home/<USER>/argutus-craft-site/server.py').read(), 'server.py', 'exec')"
systemctl --user restart argutus-craft-site.service
systemctl --user is-active argutus-craft-site.service
curl -sI http://127.0.0.1:3020/porthuron/                 # 301, Location: /PortHuron/
curl -sI http://127.0.0.1:3020/PORTHURON                  # 301, Location: /PortHuron
curl -sI "http://127.0.0.1:3020/porthuron/data/manifest.json?x=1"
                                                          # 301, Location: /PortHuron/data/manifest.json?x=1
curl -sI http://127.0.0.1:3020/PortHuron/                 # 200 (unchanged)
curl -sI http://127.0.0.1:3020/play/version.json?a=b      # 301 /argutara/version.json?a=b (unchanged)
```

### 5c. Ingress — scope case-insensitivity to the porthuron alternative

```diff
   - hostname: argutus.party
-    path: ^/(argutara|play|craft|bluewater|island|games|ashen|kart|swu-practicer|PortHuron)(/.*)?$
+    path: ^/(argutara|play|craft|bluewater|island|games|ashen|kart|swu-practicer|(?i:porthuron))(/.*)?$
     service: http://localhost:3020
```

Validate and rule-test **before** restarting the tunnel:

```sh
~/.local/bin/cloudflared tunnel --config ~/.cloudflared/config.yml ingress validate
# expect: OK
~/.local/bin/cloudflared tunnel --config ~/.cloudflared/config.yml ingress rule https://argutus.party/porthuron/
# expect: Matched rule #5, service http://localhost:3020
~/.local/bin/cloudflared tunnel --config ~/.cloudflared/config.yml ingress rule https://argutus.party/PORTHURON/data/manifest.json
# expect: Matched rule #5, service http://localhost:3020
~/.local/bin/cloudflared tunnel --config ~/.cloudflared/config.yml ingress rule https://argutus.party/porthuronfoo
# expect: Matched rule #6, service http://localhost:3010 (unchanged)
sudo systemctl restart cloudflared-relay.service
systemctl is-active cloudflared-relay.service
```

If `ingress validate` rejects `(?i:...)` (not expected on RE2), use
`[Pp][Oo][Rr][Tt][Hh][Uu][Rr][Oo][Nn]` in place of `(?i:porthuron)`
and re-validate; do not restart the tunnel on an unvalidated config.
Rollback for either half: restore the `-porthuron-case` backup and
restart that one service.

### 5d. Public verification (status + Location + title/content)

Redirects (check `Location`, not just status):

```sh
curl -sI https://argutus.party/porthuron
# 301, Location: /PortHuron
curl -sI https://argutus.party/porthuron/
# 301, Location: /PortHuron/
curl -sI https://argutus.party/PORTHURON
# 301, Location: /PortHuron
curl -sI "https://argutus.party/PoRtHuRoN/data/manifest.json?x=1"
# 301, Location: /PortHuron/data/manifest.json?x=1
curl -sI https://argutus.party/porthuronfoo
# NOT a PortHuron redirect (still Social fallback, 200 HTML)
```

Followed content (titles / JSON, not just 200):

```sh
curl -sL https://argutus.party/porthuron | grep -oi '<title>[^<]*</title>'
# <title>Port Huron — 1:1 Diorama</title>
curl -sL https://argutus.party/porthuron/data/manifest.json | head -c 200
# JSON starting { "package": "port-huron-corridor", ... }  (not HTML)
curl -sI https://argutus.party/PortHuron/
# 200, text/html (canonical unchanged, no redirect loop)
curl -s https://argutus.party/PortHuron/ | grep -oi '<title>[^<]*</title>'
# <title>Port Huron — 1:1 Diorama</title>
```

Unbroken neighbours (baseline titles captured 2026-12-23 ~17:43 EST):

```sh
curl -s https://argutus.party/          | grep -oi '<title>[^<]*</title>'
# <title>Argutus — open social on Nostr</title>
curl -s https://book.argutus.party/     | grep -oi '<title>[^<]*</title>'
# <title>Argutus Book — classic social, on Nostr</title>
curl -s https://argutus.party/bluewater/ | grep -oi '<title>[^<]*</title>'
# <title>BLUE WATER on Argutus</title>
curl -s https://argutus.party/games/    | grep -oi '<title>[^<]*</title>'
# <title>Argutus Games — free, open-source games</title>
curl -s https://argutus.party/island/   | grep -oi '<title>[^<]*</title>'
# <title>Argutus Island Life on Argutus</title>
curl -sI https://argutus.party/play      # 301, Location: /games (legacy intact)
```

Note: curl from this VM traverses a proxy and shows a
`HTTP/1.1 200 Connection Established` preamble on `-I`; judge by the
second status block / `Location` line.
