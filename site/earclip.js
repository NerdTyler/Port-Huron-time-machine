// Ear-clipping triangulation for building roofs/parks.
// Input: flat [x,z,x,z,...] wound NEGATIVE signed area (build.py gate).
// Output: index triples [a,b,c] wound so a flat roof tri (a,b,c) has
// normal y>0. A centroid fan flips on concave footprints (9,762 of 60,330
// buildings have a non-up fan tri) — this is the correct triangulation.
// Shared by index.html and the node selftest (selftest.mjs).
export function earclip(flat) {
  const n = flat.length / 2;
  if (n < 3) return [];
  const X = i => flat[2*i], Z = i => flat[2*i+1];
  const area2 = (a,b,c) => (X(b)-X(a))*(Z(c)-Z(a)) - (Z(b)-Z(a))*(X(c)-X(a));
  const inTri = (p,a,b,c) => area2(a,b,p) <= 0 && area2(b,c,p) <= 0 && area2(c,a,p) <= 0;
  const idx = Array.from({length:n}, (_,i)=>i);
  const tris = [];
  let guard = 0;
  while (idx.length > 3 && guard++ < 10000) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const a = idx[(i+idx.length-1)%idx.length], b = idx[i], c = idx[(i+1)%idx.length];
      if (area2(a,b,c) >= 0) continue; // reflex for negative winding
      let ear = true;
      for (const p of idx) { if (p!==a && p!==b && p!==c && inTri(p,a,b,c)) { ear=false; break; } }
      if (!ear) continue;
      tris.push(a,b,c); idx.splice(i,1); clipped = true; break;
    }
    if (!clipped) break;
  }
  if (idx.length === 3) tris.push(idx[0], idx[1], idx[2]);
  return tris;
}
export function signedArea(flat) {
  const n = flat.length/2; let s = 0;
  for (let i = 0; i < n; i++) { const j = (i+1)%n; s += flat[2*i]*flat[2*j+1] - flat[2*j]*flat[2*i+1]; }
  return s/2;
}
// Fallback for self-touching footprints where earclip cannot complete:
// centroid fan, each tri flipped so its normal is up. Returns flat xyz
// positions at height y (caller supplies roof height).
export function roofFanPositions(flat, y) {
  const n = flat.length/2; let cx=0, cz=0;
  for (let i=0;i<n;i++){cx+=flat[2*i];cz+=flat[2*i+1];} cx/=n; cz/=n;
  const pos=[];
  for (let i=0;i<n;i++){const j=(i+1)%n;
    const x1=flat[2*i],z1=flat[2*i+1],x2=flat[2*j],z2=flat[2*j+1];
    const ny=(z1-cz)*(x2-cx)-(x1-cx)*(z2-cz);
    if (ny>0) pos.push(cx,y,cz, x1,y,z1, x2,y,z2);
    else pos.push(cx,y,cz, x2,y,z2, x1,y,z1);
  }
  return pos;
}
// Roof positions at height y: earclip tris, or flipped fan fallback when
// earclip cannot complete / a tri flips (self-touching footprints, 2 of
// 60,330). Every emitted tri has normal y>0 — build.py gate proves it.
export function roofPositions(flat, y) {
  const n = flat.length/2, tris = earclip(flat);
  const ny = (a,b,c) => (flat[2*b+1]-flat[2*a+1])*(flat[2*c]-flat[2*a])
                      - (flat[2*b]-flat[2*a])*(flat[2*c+1]-flat[2*a+1]);
  if (tris.length !== (n-2)*3) return roofFanPositions(flat, y);
  for (let i=0;i<tris.length;i+=3) if (ny(tris[i],tris[i+1],tris[i+2]) <= 0) return roofFanPositions(flat, y);
  const pos = [];
  for (const i of tris) pos.push(flat[2*i], y, flat[2*i+1]);
  return pos;
}
