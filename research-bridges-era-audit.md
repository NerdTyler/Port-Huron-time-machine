# Bridges era audit — correct bridge, correct era

the maintainer, 2026-12-26 10:03 EST, verbatim: "make sure the correct bridges
are modeled for the correct era"

Audit of Time Machine v1.0.66, fixes shipped v1.0.67. Sources:
research-bridges.md, research-bluewater-bridge.md,
research-7th-street-swing-bridge.md, plus HistoricBridges.org, HAER
MI-38, Michigan railroad histories, CSXT Historical Society journal,
The Keel, NBI via bridgereport.org (checked 2026-12-26).

## Defects found in v1.0.66

1. Hero predecessors missing: Military St showed NO bridge before
   1991, 10th St none before 1958, GTW rail none before 1929, Pere
   Marquette none before 1931. Only 7th St had its swing predecessor.
2. All 257 generic OSM decks rendered in every era, including 1850:
   Interstate/402/CBP plaza decks stood in the ferry era.
3. Pere Marquette Abt was locked raised in every era; it operated
   normally until the 1970s.
4. Wadhams Road showed only the current (2010) form in all eras,
   despite its documented four-bridge sequence.

## Hero era table (implemented)

| Crossing | Era forms |
|---|---|
| Military St | 1850-54 wooden windlass draw (1833 bridge, 22 ft wide, two 20-ft leaves, destroyed 1854, documented) → 1855-84 timber bowstring swing (c.1850s, transition est.) → 1885-1913 iron Pratt through-truss swing (ca.1880s Smith Bridge Co. style, from-year est.) → 1914-90 Strauss double-leaf bascule, ornate arch-lattice railing, wooden walkways (documented; construction 1912-13 in HAER/LOC vs built 1914 in HistoricBridges, labelled) → 1991+ current rolling-lift |
| 7th St | absent pre-c.1875 → Warren through-truss swing c.1875-1931 → 1932 single-leaf fixed-trunnion bascule (NBI 1933, labelled) |
| 10th St | absent pre-1898 (earlier crossing unverified) → pin-connected swing, ornate railings, deck plate girder approaches, 1898-1957 (31 July 1897 Engineering Record Groton contract "may refer to this bridge"; from-year est.) → double-leaf rolling-lift bascule built 1956-58 (NBI 1957 vs HistoricBridges 1958, labelled; swing shown through construction years, simplification) |
| GTW/CN rail | absent pre-1859 → iron swing draw 1859-1928, hand powered, semaphore (documented; length reports conflict: 122 ft 6 in draw vs 342 ft structure) → 1929 Scherzer rolling-lift. One railroad-history page says this drawbridge was "built in 1913" — conflicts with HistoricBridges 1929 and the 1859 reports; flagged, not resolved, 1929 kept |
| Pere Marquette/CSX | absent pre-1898 (1881 PH&NW petition and 1889 iron bridge reports exist but crossing identity/location unverified) → 1898 swing → 1931 Abt bascule, operates for boats → locked raised from 1975 (Keel) vs 1980 (CSXT journal), both reported, 1975 used → demolished Apr 2023, absent 2023+ |
| Blue Water | none pre-1938 (ferry) → 1938 cantilever truss single span → 1997 tied-arch second span, twin. Clearance 150 vs 152 ft conflict already flagged |
| Wadhams Rd, Black River | massive wooden (est. bracket to 1900) → pin-connected Pratt through truss on west alignment (est. bracket 1900-1938; ruined caissons documented) → 1939/40 deck plate girder, 527 ft, 6% grade → demolished 2010-11 → 2010 steel girder current (NBI). Wooden/Pratt transition years undocumented, estimated |
| I-69/I-94 Black River | fixed deck girder built 1950 (documented), generic bucket 1950 |
| Christina St over Hwy 402 | concrete rigid frame 1951 (documented), generic bucket 1951 |

All swing predecessors rotate sideways ~90 degrees on a center pivot
pier, boats pass the side channel, traffic queues on the same signal,
walking deck is a gap when open. Military windlass leaves lift.
1914 Strauss leaves lift with ornate railing and wooden walkways.

## Generic decks (257 ways)

OSM carries zero start_date for these (research-bridges.md census), so
born-year buckets are: documented anchors (above, plus Hwy 402
approach opened 1953, extension completed 1982, I-94 eastern terminus
completed at the bridge 1964, Wadhams current 2010) and otherwise
class-based ESTIMATES: rail 1875, trunk/primary 1925, secondary 1935,
tertiary 1910, residential/unclassified/service 1900, footway/path/
cycleway 1960, CBP plaza lanes 2000, construction 2026. Deck colour
by bucket (timber before 1900, pale concrete 1900-49, asphalt after)
is a form hint, not evidence. A bucket year means "a crossing of
roughly this class by then", not a documented build date for that way.

Known generic gaps, not invented: Wadhams Road over Pine River
(1927 concrete camelback, demolished 2007) is not a separate way in
bridges.json, so no camelback form is shown; Old Lakeshore Rd Perch
Creek pony truss 1910 is snippet-grade, left in its class bucket;
Black River Canal crossings (Pine Grove/Gratiot/Krafft) years unknown,
class buckets; Sarnia grade separations follow Hwy 402 section dates
only where named 402.

## Conflicts kept labelled

- Military Strauss: construction 1912-13 (HAER/LOC) vs built 1914.
- Military bowstring/Pratt transition: decades only, estimated.
- 7th bascule 1932 vs NBI 1933; swing span identity c.1875 unknown.
- 10th bascule 1957 (NBI) vs 1958 (HistoricBridges), built 1956-58.
- GTW draw: 1859 swing length 122.5 ft vs 342 ft; "built 1913" page
  vs 1929 Scherzer.
- Pere Marquette locked raised 1975 vs 1980; pre-1898 crossing
  identity unverified; one page's "original 1859, rebuilt 1913"
  appears to conflate the GTW crossing and is not used.
- Blue Water clearance 150 vs 152 ft.
- Wadhams wooden/Pratt years undocumented.
