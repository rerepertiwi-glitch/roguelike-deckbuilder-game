// The toll-keepers of the flooded post road. Every intent is shown before it lands:
// planning around a known hit is the whole game.
export const ENEMIES = {
  toll_gull: {
    name: 'Toll Gull', hp: [24, 30], art: 'gull', hue: '#e8eef2',
    blurb: 'It has collected the same coin eleven times. It will collect yours.',
    moves: [
      { kind:'attack', dmg:6, label:'Peck for the toll' },
      { kind:'attack', dmg:3, hits:2, label:'Double peck' },
      { kind:'buff', strength:1, label:'Puffs up (+1 Strength)' },
    ],
  },
  drowned_clerk: {
    name: 'Drowned Clerk', hp: [34, 42], art: 'clerk', hue: '#9db8c4',
    blurb: 'Still stamping forms at the bottom of the canal. Yours is next.',
    moves: [
      { kind:'attack', dmg:8, label:'Stamp: REJECTED' },
      { kind:'debuff', curse:1, label:'Files a Drowned Letter in your deck' },
      { kind:'defend', block:9, label:'Hides behind ledgers' },
    ],
  },
  wax_widow: {
    name: 'Wax Widow', hp: [38, 46], art: 'widow', hue: '#f0c987',
    blurb: 'She seals every door she ever loved. Then she seals the windows.',
    moves: [
      { kind:'attack', dmg:7, label:'Sealing kiss' },
      { kind:'defend', block:12, label:'Pours a wax wall' },
      { kind:'attack', dmg:11, label:'The final seal' },
    ],
  },
  ink_squid: {
    name: 'Post-Office Squid', hp: [30, 38], art: 'squid', hue: '#9b7ede',
    blurb: 'Eight arms, eight rubber stamps, zero mercy for late post.',
    moves: [
      { kind:'attack', dmg:4, hits:3, label:'Stamp, stamp, stamp' },
      { kind:'debuff', weak:1, label:'Ink in your eyes (Weak)' },
      { kind:'attack', dmg:9, label:'Tentacle postmark' },
    ],
  },
  bell_buoy: {
    name: 'Bell Buoy', hp: [44, 54], art: 'buoy', hue: '#e5484d',
    blurb: 'It tolls for boats that are not coming. Tonight it tolls for yours.',
    moves: [
      { kind:'attack', dmg:10, label:'Toll: heavy swing' },
      { kind:'buff', strength:2, label:'Rings louder (+2 Strength)' },
      { kind:'attack', dmg:6, hits:2, label:'Ding. Dong.' },
    ],
  },
  parcel_crab: {
    name: 'Parcel Crab', hp: [36, 44], art: 'crab', hue: '#ff9d76',
    blurb: 'Your parcel arrived. The crab inside it has opinions.',
    moves: [
      { kind:'defend', block:10, label:'Retreats into the parcel' },
      { kind:'attack', dmg:9, label:'Claw: sign here' },
      { kind:'attack', dmg:5, hits:2, label:'Snip the string, twice' },
    ],
  },
  fog_conductor: {
    name: 'Fog Conductor', hp: [40, 48], art: 'conductor', hue: '#bfe3e2',
    blurb: 'He conducts the fog like an orchestra that drowned mid-symphony.',
    moves: [
      { kind:'debuff', weak:2, label:'Fog swallows the lantern (Weak 2)' },
      { kind:'attack', dmg:12, label:'Crescendo' },
      { kind:'defend', block:8, label:'A wall of fog' },
    ],
  },
  // --- elites ---
  captain_ledger: {
    name: 'Captain Ledger', hp: [86, 96], art: 'captain', hue: '#f5c542', elite: true,
    blurb: 'Every debt on the river is in his book. Your name is underlined twice.',
    moves: [
      { kind:'attack', dmg:13, label:'Collects, with interest' },
      { kind:'debuff', curse:1, label:'Writes you into the ledger' },
      { kind:'attack', dmg:6, hits:3, label:'Three instalments' },
      { kind:'buff', strength:2, label:'Raises the interest (+2 Strength)' },
    ],
  },
  mother_of_moths: {
    name: 'Mother of Moths', hp: [78, 88], art: 'moth', hue: '#f5d0fe', elite: true,
    blurb: 'She eats lantern-light and the letters written by it. Yours smell wonderful.',
    moves: [
      { kind:'attack', dmg:8, hits:2, label:'Wingbeats like pages' },
      { kind:'defend', block:14, label:'A cocoon of old post' },
      { kind:'attack', dmg:16, label:'She takes the light' },
    ],
  },
  // --- boss ---
  postmaster: {
    name: 'The Postmaster, Twice Drowned', hp: [140, 140], art: 'postmaster', hue: '#ffb347', boss: true,
    blurb: 'He drowned in 1897. He drowned again in 1903. The post, he insists, must go through.',
    moves: [
      { kind:'attack', dmg:14, label:'Dead letter office: yours' },
      { kind:'debuff', curse:2, label:'Two letters, no address' },
      { kind:'attack', dmg:7, hits:3, label:'Stamped. Stamped. Stamped.' },
      { kind:'buff', strength:2, label:'The river rises (+2 Strength)' },
      { kind:'defend', block:16, label:'A dam of undelivered post' },
    ],
  },
};
export function makeEnemy(id, rng, floor) {
  const def = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.032;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  return {
    id, name: def.name, art: def.art, hue: def.hue, blurb: def.blurb,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0,
    kindled: 0, soaked: 0, seal: 0,
    moveIndex: rng.int(0, def.moves.length - 1), intent: null, enraged: false,
  };
}
export function chooseIntent(enemy, rng) {
  const moves = ENEMIES[enemy.id].moves;
  // Mostly walk the pattern so fights can be learned; sometimes shuffle one step.
  enemy.moveIndex = (enemy.moveIndex + (rng.chance(0.72) ? 1 : rng.int(1, moves.length - 1))) % moves.length;
  let move = moves[enemy.moveIndex];
  if (enemy.boss && enemy.hp <= enemy.maxHp / 2 && !enemy.enraged) {
    enemy.enraged = true;
    move = { kind:'buff', strength:3, label:'HE DROWNS A THIRD TIME (+3 Strength)' };
  }
  enemy.intent = { ...move };
  return enemy.intent;
}
export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return { icon:'?', text:'…' };
  const weakMult = enemy.weak > 0 ? 0.75 : 1;
  if (m.kind === 'attack') {
    const each = Math.max(0, Math.floor((m.dmg + enemy.strength) * weakMult));
    return { icon:'⚔', cls:'atk', text: `${m.label} — ${each}${m.hits > 1 ? `×${m.hits}` : ''} dmg` };
  }
  if (m.kind === 'defend') return { icon:'🛡', cls:'def', text: `${m.label} — +${m.block} Block` };
  if (m.kind === 'buff') return { icon:'▲', cls:'buf', text: m.label };
  return { icon:'✉', cls:'dbf', text: m.label };
}
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['postmaster'];
  if (kind === 'elite') return [rng.pick(['captain_ledger', 'mother_of_moths'])];
  const early = [['toll_gull'], ['parcel_crab'], ['toll_gull','toll_gull'], ['drowned_clerk']];
  const mid = [['ink_squid'], ['wax_widow'], ['drowned_clerk','toll_gull'], ['parcel_crab','ink_squid'], ['bell_buoy']];
  const late = [['fog_conductor'], ['bell_buoy','toll_gull'], ['wax_widow','ink_squid'], ['fog_conductor','parcel_crab'], ['bell_buoy','drowned_clerk']];
  return rng.pick(floor <= 2 ? early : floor <= 5 ? mid : late);
}
