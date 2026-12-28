#!/usr/bin/env python3
"""Gate: zero shipped trees on pitch/track/playground/beach/ice_rink/
pool polygons, named water east outside parks, blue-water aerial
pixels, or shadow-only false crowns (the maintainer 2026-12-25)."""
import json, os, collections
from audit_trees_shadow import classify, SITE

trees = json.load(open(f"{SITE}/trees.json"))["t"]
bad = collections.Counter()
for t in trees:
    reason, _ = classify(t)
    if reason: bad[reason] += 1
print("trees", len(trees), "violations", dict(bad))
assert not bad, bad
print("ALL PASS")
