# City statues — inventory, audit, upgrade (2026-12-24)

the maintainer: "Make sure city statues are modeled in the game as close as
possible to real life." Reference law: open sources first, written
notes, original geometry, no imagery shipped/traced. Google Street
View not viewed (generic subagent, no live browser) — per-statue
photo refinement queued for browser lane / the maintainer photos.

## Inventory: 17 statue/sculpture entries

Already bespoke in models-bespoke.js (audited, era-gated):
Soldiers & Sailors figures 1893 (flag soldier atop shaft,
infantryman + sailor flanking, eagle plaque, Parrott guns);
Blue Water Maiden 1964/66 Kiefer fountain → 1981 MOC → 2010
parkway boulder, green bronze, arm raised (plaque says donated
1966, gift account says Aug 1964 — conflict flagged, gate 1964);
Young Thomas Edison (Mino Duffy Kramer, cap/scarf, tray of papers,
stone pedestal THOMAS ALVA EDISON, green patina); Night & Day
1962 Marshall M. Fredericks (Night reclining on swan, Day angular
on otter among pike, Sculptured Clock theme); Sarnia Cenotaph
unveiled 7 Nov 1921, bronze Tommy sculpted 1921 by J.G. Tickle
added 11 Nov 1922, Brodie helmet/reversed rifle, 1955 wings;
Point Edward cenotaph obelisk 1922; Stella Clair 2014 Lou
Rodriquez 1,500 lb sturgeon; Sugar the Iron Horse 2014 James
Oleson 7 ft scrap/rail; Seven Grandfather Teachings oak animals
Garrett Nahdee; Rainbow Park 3 sculptures + Great Lakes sculpture
(forms estimated — photo gaps, honest).

Added in site/statues.js (6):
- William Pitt Edison transit sculpture, 720 McMorran Blvd,
  unveiled 14 Dec 2018, Mino Duffy Kramer, powder-coated
  fabricated aluminium 16 x 7.5 ft, horse-drawn streetcar with
  five milestone window panels. Documented dims/artist/date.
- Alexander Mackenzie waterfront pillar, Mackenzie Park Sarnia,
  monument 1968: bronze-clad pillar, relief bearded portrait,
  tools/rails/buildings reliefs, federal plaque (PM 1873-78).
- Mackenzie family monument, Lakeview Cemetery: 19 ft, 50+
  interred, plaque 1994, national monument site 1998.
- Souls Memorial plinth, Point Edward: Dennis Henry-Shawnoo
  hand-carved single stone, ancestor faces, otter among pike in
  reflecting pool, memorial wall. Year estimated (gate 2000).
- Rocky the Rock Snake, Point Edward Waterfront, June 2023,
  13 stones → 11,000+ by Apr 2024, grows by year in model.
- City of Port Huron steam barge, River Walk spring 2026,
  Scott Campbell 1/10 scale 1869 barge, steel/wood 16x3x3.5 ft.

## Counts
Inventory 17; modeled bespoke 15; generic-form 2 (Rainbow,
Great Lakes). Labels 25 → 27. Selftest statues-selftest.mjs
ALL PASS (era gates + meshes).

## Gaps / QA owed
Rainbow/Great Lakes forms, Souls year, Mackenzie pillar sculptor,
exact placements (park/address offsets), Edison statue unveiling
year. the maintainer eye-level QA: Maiden, Edison, Tommy 1921 vs 1922,
transit sculpture, Mackenzie pillar, Rocky.
