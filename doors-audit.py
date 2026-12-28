#!/usr/bin/env python3
"""Door placement audit (the maintainer 2026-12-25). Tiers never blended:
T1 measured OSM entrance nodes; T2 derived street-segment front /
street-facing footprint edge; T3 estimated archetype door offset."""
import json, collections, math
b=json.load(open('site/data/buildings.json'))
kinds=b['kinds']
DOOR={'civic','school','office','apartments','condo','hotel','health',
 'government','leisure','library','college','industrial','warehouse',
 'funeral','care','dormitory','theater','yes'}
houses=generic=storefront=0; by=collections.Counter()
for h,ki,year,side,flat in b['b']:
    kind=kinds[ki]; n=len(flat)//2; area=0
    for i in range(n):
        j=(i+1)%n; area+=flat[2*i]*flat[2*j+1]-flat[2*j]*flat[2*i+1]
    area=abs(area)/2
    if kind in ('house','detached','terrace') and 35<=area<=350 and 2.5<=h<=12:
        houses+=1
    elif kind in DOOR and h>=2.6 and 45<=area<=9000 and not(kind=='yes' and (area<80 or h<3.4)):
        generic+=1; by[kind]+=1
    elif kind in ('retail','food','commercial'):
        storefront+=1
ent=json.load(open('~/workspace/blue-water/map/full_fidelity/osm_entrances.json'))
print(f"T1 measured OSM entrance nodes retained: {len(ent['elements'])}")
print(f"T2/T3 house outlined doors (street front derived, offset estimated): {houses}")
print(f"T2 generic entrances street-facing edge: {generic} {dict(by.most_common())}")
print(f"commercial storefront-system entrances (separate module): {storefront}")
print("church/school/public/hero/bar/hospital doors: bespoke modules")
