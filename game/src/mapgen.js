// A branching flooded road: 8 rows of rooms, every path ending at the Postmaster.
// The map is the run — choosing a road is choosing which risks to be paid for.
export const NODE_META = {
  battle:   { icon:'⚔', label:'Battle',   color:'#e5484d' },
  elite:    { icon:'★', label:'Elite',    color:'#f5c542' },
  event:    { icon:'?', label:'Event',    color:'#9b7ede' },
  rest:     { icon:'☾', label:'Rest',     color:'#2dd4bf' },
  shop:     { icon:'◉', label:'Shop',     color:'#ffb347' },
  treasure: { icon:'✦', label:'Treasure', color:'#fde68a' },
  boss:     { icon:'♛', label:'The Postmaster', color:'#ff7a45' },
  start:    { icon:'⛵', label:'The Ferry', color:'#bfe3e2' },
};
export function generateMap(rng) {
  const rows = 8;
  const nodes = [];
  const byId = {};
  const add = (row, col, type) => {
    const node = { id: `n${nodes.length}`, row, col, type, next: [], done: false,
      x: 0, y: 0 };
    nodes.push(node); byId[node.id] = node; return node;
  };
  const start = add(-1, 1.5, 'start'); start.done = true;
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const cols = r === 0 ? [0, 1, 2, 3] : rng.sample([0, 1, 2, 3], rng.int(3, 4)).sort();
    const rowNodes = cols.map((c) => add(r, c, typeFor(rng, r, rows)));
    grid.push(rowNodes);
  }
  const boss = add(rows, 1.5, 'boss');
  // Connect: each node rows to 1–2 nodes in the next row within one column.
  const link = (a, b) => { if (!a.next.includes(b.id)) a.next.push(b.id); };
  for (const n of grid[0]) link(start, n);
  for (let r = 0; r < rows - 1; r++) {
    for (const n of grid[r]) {
      const near = grid[r + 1].filter((m) => Math.abs(m.col - n.col) <= 1);
      const targets = near.length ? near : grid[r + 1];
      link(n, rng.pick(targets));
      if (targets.length > 1 && rng.chance(0.45)) link(n, rng.pick(targets));
    }
    // No orphan rooms: every node above must be reachable from below.
    for (const m of grid[r + 1]) {
      if (!grid[r].some((n) => n.next.includes(m.id))) {
        const near = grid[r].filter((n) => Math.abs(n.col - m.col) <= 1);
        link(rng.pick(near.length ? near : grid[r]), m);
      }
    }
  }
  for (const n of grid[rows - 1]) link(n, boss);
  // Layout coordinates for the SVG (boss at top, ferry at bottom).
  for (const n of nodes) {
    n.x = 130 + n.col * 250 + (n.type === 'boss' || n.type === 'start' ? 0 : ((n.row * 37 + n.col * 53) % 41) - 20);
    n.y = 640 - (n.row + 1) * 68;
  }
  boss.x = 505; boss.y = 44;
  start.x = 505; start.y = 676;
  return { nodes, byId, startId: start.id, bossId: boss.id, rows };
}
function typeFor(rng, row, rows) {
  if (row === 0) return 'battle';
  if (row === rows - 1) return rng.chance(0.7) ? 'rest' : 'shop';
  if (row === 3) return rng.pick(['treasure','event','battle','shop']);
  const roll = rng.next();
  if (roll < 0.42) return 'battle';
  if (roll < 0.56) return 'event';
  if (roll < 0.68) return row >= 2 ? 'elite' : 'battle';
  if (roll < 0.79) return 'shop';
  if (roll < 0.90) return 'rest';
  return 'treasure';
}
export function availableNodes(map, currentId) {
  return map.byId[currentId].next.map((id) => map.byId[id]);
}
