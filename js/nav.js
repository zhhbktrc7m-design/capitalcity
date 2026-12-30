// Collision and path finding on an 8px grid, shared by the player and the townsfolk.
const C = 8;
function file(w) { const m = new Map(); m.n = w.solids.length; for (const s of w.solids) for (let v = Math.floor((s.y - 8) / 64); v <= s.y + s.h + 8 >> 6; v++) for (let u = Math.floor((s.x - 8) / 64); u <= s.x + s.w + 8 >> 6; u++) { const k = v * 4096 + u; if (!m.has(k)) m.set(k, []); m.get(k).push(s); } return m; }
export function blocked(w, x, y) {
  if (x < 6 || y < 8 || x > w.w - 6 || y > w.h - 1 || w.wet(x - 4, y) || w.wet(x + 4, y) || w.wet(x, y - 4)) return true;
  // Solid things are filed by 64px square, so a map can hold thousands of them.
  const near = w.near?.n === w.solids.length ? w.near : (w.near = file(w)); for (const s of near.get((y >> 6) * 4096 + (x >> 6)) ?? []) if (x + 5 > s.x && x - 5 < s.x + s.w && y > s.y && y - 5 < s.y + s.h) return true; return false;
}
const clear = (w, a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)); for (let i = 1; i <= n; i++) if (blocked(w, a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; };
// One step along a planned route: straight on if possible, else around the corner it clipped. Says how far it got.
export function stride(w, p, mx, my) {
  const s = Math.hypot(mx, my), a = Math.atan2(my, mx);
  for (const turn of [0, .5, -.5, 1, -1, 1.7, -1.7]) { const x = p.x + Math.cos(a + turn) * s, y = p.y + Math.sin(a + turn) * s; if (!blocked(w, x, y)) { p.x = x; p.y = y; return s; } }
  return 0;
}
export function path(w, from, to) {
  const gw = Math.ceil(w.w / C), gh = Math.ceil(w.h / C), grid = w.grid ??= new Int8Array(gw * gh).fill(-1);
  const open = i => { if (grid[i] < 0) grid[i] = blocked(w, i % gw * C + 4, (i / gw | 0) * C + 6) ? 0 : 1; return grid[i]; };
  const near = p => { const cx = Math.floor(p.x / C), cy = Math.floor(p.y / C); let best = -1, bd = 1e9; for (let r = 0; r < 12 && best < 0; r++) for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || y < 0 || x >= gw || y >= gh || Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== r) continue; const i = y * gw + x; if (open(i)) { const d = Math.hypot(x * C + 4 - p.x, y * C + 6 - p.y); if (d < bd) { bd = d; best = i; } } } return best; };
  const s = near(from), t = near(to); if (s < 0 || t < 0) return null;
  const G = new Float32Array(gw * gh).fill(1e9), from_ = new Int32Array(gw * gh).fill(-1), heap = [], tx = t % gw, ty = t / gw | 0;
  const h = i => { const dx = Math.abs(i % gw - tx), dy = Math.abs((i / gw | 0) - ty); return dx + dy - .59 * Math.min(dx, dy); };
  const push = (i, f) => { let k = heap.push([f, i]) - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
  const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let k = 0; for (;;) { let m = k; for (const q of [2 * k + 1, 2 * k + 2]) if (q < heap.length && heap[q][0] < heap[m][0]) m = q; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return r[1]; };
  G[s] = 0; push(s, h(s)); const done = new Uint8Array(gw * gh);
  while (heap.length) {
    const i = pop(); if (i === t) break; if (done[i]) continue; done[i] = 1; const x = i % gw, y = i / gw | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= gw || b >= gh) continue; const j = b * gw + a; if (done[j] || !open(j) || (dx && dy && (!open(y * gw + a) || !open(b * gw + x)))) continue; const c = G[i] + (dx && dy ? 1.41 : 1); if (c < G[j]) { G[j] = c; from_[j] = i; push(j, c + h(j)); } }
  }
  if (s !== t && from_[t] < 0) return null;
  const cells = []; for (let i = t; i >= 0; i = from_[i]) cells.push({ x: i % gw * C + 4, y: (i / gw | 0) * C + 6 }); cells.reverse();
  if (!blocked(w, to.x, to.y)) cells.push({ x: to.x, y: to.y });
  // Straighten: skip every point that can be walked past in a direct line.
  const out = []; let at = from, k = 0; while (k < cells.length) { let j = Math.min(cells.length - 1, k + 24); while (j > k && !clear(w, at, cells[j])) j--; out.push(cells[j]); at = cells[j]; k = j + 1; } return out;
}
