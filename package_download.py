#!/usr/bin/env python3
"""Build the downloadable Port Huron Time Machine zip.

One command:  python3 package_download.py [version]
Version defaults to download-version.txt beside this script.
Output: site/download/port-huron-time-machine-<version>.zip
        site/download/latest.json  {version, data_version, size, sha256, file}
The zip contains the full site (minus site/download/ itself) under a
port-huron-time-machine/ folder, plus README.md, LICENSE.txt, VERSION.
Scans run before zipping: private-data patterns + the private owner
leak scan (counts only). Any hit aborts the package.
Repackage after every site slice: bump download-version.txt, rerun,
redeploy site/ (games store reads version.json live, no store edit).
The zip copy is stamped with its version in update-check.js so it can
check the live manifest and banner when a newer zip exists; the web
copy keeps the placeholder and never checks (it is always latest).
version.js mirrors version.json for that check: version.json is served
without CORS headers, so cross-origin fetch from a self-hosted copy is
blocked and the checker falls back to loading version.js as a script.
"""
import hashlib, json, os, re, shutil, subprocess, sys, tempfile, zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, "site")
PATTERNS = re.compile(
    r"100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.[0-9]+\.[0-9]+"
    r"|192\.168\.[0-9]+\.[0-9]+|maintainer-user|~|id_ed25519"
    r"|nsec1|BEGIN [A-Z ]*PRIVATE KEY")

def main():
    version = sys.argv[1] if len(sys.argv) > 1 else \
        open(os.path.join(ROOT, "download-version.txt")).read().strip()
    manifest = json.load(open(os.path.join(SITE, "data/manifest.json")))
    dv = manifest["data_version"]
    stage = tempfile.mkdtemp(prefix="phtm-pkg-")
    pkg = os.path.join(stage, "port-huron-time-machine")
    shutil.copytree(SITE, pkg,
                    ignore=shutil.ignore_patterns("download", "version.json",
                                          "version.js", "trees.json"))  # tree chunks ship instead (2026-12-27)

    # Stamp this package's version into the update checker (zip copies
    # only; site/update-check.js keeps the placeholder for the web).
    uc = os.path.join(pkg, "update-check.js")
    uc_text = open(uc).read()
    if "__PHTM_VERSION__" not in uc_text:
        sys.exit("update-check.js placeholder missing — refusing to "
                 "package a zip that cannot check for updates")
    open(uc, "w").write(uc_text.replace("__PHTM_VERSION__", version))

    readme = f"""# Port Huron Time Machine — version {version}

A walkable, teleportable 1:1 replica of Port Huron and its surrounding
area — Fort Gratiot, Jeddo, Wadhams, Lakeport, Marysville, Kimball,
Clyde, Burtchville, Port Huron Township, Sarnia, and Point Edward —
built from open data. Real terrain and aerial ground,
{manifest["counts"]["buildings"]:,} buildings at real heights, bridges
(the Black River drawbridges open for boats), trees, and
{manifest["counts"]["addresses"]:,} addresses you can teleport to.
Drag the era slider from 1850 to today and watch the town grow.
Coverage is tiered and labelled: the Port Huron/Sarnia core at full
detail, ring towns full-ish, rural countryside with capped trees/lamps.

Data version: {dv}
Live version: https://argutus.party/PortHuron/
This copy checks that live manifest on load and shows a banner linking
the new zip when a newer version exists (silent when offline; dismiss
the banner to hide it for that version).

## How to run

This is a static website. It fetches its data files, so opening
index.html directly (file://) will NOT work — serve the folder over
HTTP with any static file server. One command, from inside this folder:

- Windows / macOS / Linux with Python:
      python -m http.server 8000
  then open http://localhost:8000/ in your browser.
- No Python? Any static host works: drop this folder on a web server,
  a NAS, GitHub Pages, Netlify, or similar, and open the URL.
- Share it on your own network: run
      python -m http.server 8000 --bind 0.0.0.0
  then anyone on your network opens
  http://<this-computer's-address>:8000/ in a browser. Keep it on
  your own network unless you mean to publish it.

## Other ways to run it

- Browser: https://argutus.party/PortHuron/ — nothing to install,
  always the latest version.
- Standalone app: separate Windows / macOS / Linux app that
  downloads the map once, verifies it, then runs fully offline and
  updates the map itself. Links live in the Download panel on the
  browser version and in version.json beside it.
- This zip: self-host it yourself, as above.

Controls: click to look, W A S D walk, Shift fast, F fly/walk,
Space/C up/down while flying, wheel speed, Esc release. On phones:
joystick + drag to look, pinch to zoom, tap prompts to enter/drive.
Steam Deck / gamepad: left stick move, right stick look, A enter/drive,
B exit, X fly, Y teleport menu, LB/RB era, triggers up/down.
On Deck: Desktop Mode browser, or serve the folder and open it in
Game Mode browser; 1280x800 layout and Deck perf tier are built in. Search teleports to any address, street, or
place. The era slider shows buildings by year built; unknown-year
buildings (all of Sarnia — no Canadian open source has year-built)
ghost in past eras, labelled in the app.

## License

Our code (index.html, earclip.js) is MIT — see LICENSE.txt.
The DATA keeps its source licenses, listed in full in LICENSE.txt:
USGS/USDA public domain, SEMCOG (licensed with notice), OpenStreetMap
(ODbL 1.0), Ontario SWOOP aerial (Open Government Licence - Ontario),
City of Sarnia open data (Open Government Licence - City of Sarnia),
Microsoft ML Building Footprints (CDLA Permissive 2.0). If you
redistribute or self-host, keep LICENSE.txt and the in-app attribution
with it. Estimates are labelled in the app and in data/manifest.json.
"""
    lic = ["Port Huron Time Machine — license and attribution",
           f"Version {version}, data_version {dv}", "",
           "CODE (index.html, earclip.js): MIT License.",
           "Permission is hereby granted, free of charge, to any person "
           "obtaining a copy of this software and associated documentation "
           "files, to deal in the software without restriction, including "
           "without limitation the rights to use, copy, modify, merge, "
           "publish, distribute, sublicense, and/or sell copies, subject "
           "to including this notice in all copies. THE SOFTWARE IS "
           "PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND.", "",
           "Bundled library: three.js (vendor/), MIT — see "
           "vendor/THREE-LICENSE.txt.", "",
           "DATA: each source keeps its own license. Notices:", ""]
    for a in manifest.get("attribution", []):
        lic.append("- " + a)
    lic += ["", "Full source records (data/manifest.json):", ""]
    for k, v in manifest.get("sources", {}).items():
        lic.append(f"- {k}: {v}")
    open(os.path.join(pkg, "README.md"), "w").write(readme)
    open(os.path.join(pkg, "LICENSE.txt"), "w").write("\n".join(lic) + "\n")
    open(os.path.join(pkg, "VERSION"), "w").write(
        f"version {version}\ndata_version {dv}\n")

    # --- scans (counts only, never print matched private values) ---
    hits = 0
    for base, _, files in os.walk(pkg):
        for f in files:
            p = os.path.join(base, f)
            try:
                text = open(p, errors="ignore").read()
            except OSError:
                continue
            if PATTERNS.search(text):
                hits += 1
                print("SCAN HIT:", os.path.relpath(p, pkg))
    if hits:
        sys.exit(f"SCAN FAILED: {hits} file(s) with private patterns")
    leak = "~/workspace/blue-water/map/private/scan_private_leak.py"
    if os.path.exists(leak):
        r = subprocess.run(["python3", leak, pkg],
                           capture_output=True, text=True)
        print("private leak scan:", r.stdout.strip() or r.stderr.strip())
        if r.returncode != 0:
            sys.exit("SCAN FAILED: private owner/political data present")

    out_dir = os.path.join(SITE, "download")
    os.makedirs(out_dir, exist_ok=True)
    name = f"port-huron-time-machine-{version}.zip"
    out = os.path.join(out_dir, name)
    n = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for base, _, files in os.walk(stage):
            for f in sorted(files):
                p = os.path.join(base, f)
                z.write(p, os.path.relpath(p, stage))
                n += 1
    data = open(out, "rb").read()
    sha = hashlib.sha256(data).hexdigest()
    meta = {"name": "Port Huron Time Machine", "version": version,
            "data_version": dv, "file": name, "size": len(data),
            "sha256": sha,
            "url": f"https://argutus.party/PortHuron/download/{name}"}
    json.dump(meta, open(os.path.join(out_dir, "latest.json"), "w"), indent=1)
    # Games-store manifest (argutus-games CONTRACT.md section 2):
    # registry points here; version/download never hardcoded in store.
    builds = {"web": {"url": "https://argutus.party/PortHuron/"},
              "zip": {"url": meta["url"], "size": len(data),
                      "sha256": sha}}
    # Preserve standalone-client builds (published separately by
    # port-huron-time-machine-client/scripts/publish-client.py);
    # regenerating the map manifest must not wipe the client listing.
    client_manifest = os.path.join(out_dir, "client", "client.json")
    if os.path.exists(client_manifest):
        cm = json.load(open(client_manifest))
        builds["client"] = {
            "version": cm["version"],
            "manifest": "https://argutus.party/PortHuron/download/client/client.json",
            "artifacts": cm["artifacts"]}
    json.dump({"version": version,
               "notes": "Downloadable zip: run or self-host your own copy "
                        "of the 1:1 Port Huron and surrounding area diorama (Fort Gratiot, Jeddo, Wadhams, Lakeport, Marysville, Sarnia).",
               "builds": builds},
              open(os.path.join(SITE, "version.json"), "w"), indent=1)
    # Script-tag mirror of the manifest for downloaded copies' update
    # check (version.json has no CORS header; see update-check.js).
    mirror = {"version": version, "builds": {"zip": {"url": meta["url"]}}}
    open(os.path.join(SITE, "version.js"), "w").write(
        "window.__PHTM_LATEST_VERSION__ = " + json.dumps(mirror) + ";\n")
    shutil.rmtree(stage)
    print(json.dumps({**meta, "files_in_zip": n, "scan_hits": 0}, indent=1))

if __name__ == "__main__":
    main()
