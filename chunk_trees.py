#!/usr/bin/env python3
"""Split site/data/trees.json into 2 km spatial chunk files for streaming.

the maintainer 2026-12-27: "can we load the map in chunks to save performance"
Runtime fetches data/trees-index.json, then only chunks near the player
(data/trees/<tx>_<tz>.json), unloading far chunks. trees.json stays in
the repo as the audit source; the download zip excludes it (chunks are
the shipped copy). Rerun after any canopy change to trees.json.
"""
import json, os, collections, shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, "site", "data")
CHUNK_M = 2000

src = json.load(open(os.path.join(DATA, "trees.json")))
tiles = collections.defaultdict(list)
for t in src["t"]:
    tiles[(int(t[0] // CHUNK_M), int(t[1] // CHUNK_M))].append(t)

outdir = os.path.join(DATA, "trees")
if os.path.isdir(outdir):
    shutil.rmtree(outdir)
os.makedirs(outdir)
index = []
for (tx, tz), lst in sorted(tiles.items()):
    name = f"{tx}_{tz}.json"
    with open(os.path.join(outdir, name), "w") as f:
        json.dump({"t": lst}, f, separators=(",", ":"))
    index.append([tx, tz, len(lst)])

total = sum(n for _, _, n in index)
assert total == len(src["t"]), (total, len(src["t"]))
with open(os.path.join(DATA, "trees-index.json"), "w") as f:
    json.dump({"chunk_m": CHUNK_M, "total": total,
               "species": src.get("species", {}),
               "tiers": src.get("tiers", {}), "tiles": index}, f,
              separators=(",", ":"))
print(f"trees chunked: {total} trees, {len(index)} chunks of {CHUNK_M} m, "
      f"max {max(n for _,_,n in index)} trees/chunk")
