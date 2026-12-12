// The card pool. Mira's deck is a postbag: ink marks, wax seals, current carries,
// lantern-fire burns. Four suits of trouble that feed each other.
export const CARDS = [
  // --- starter ---
  { id:'oar_strike', name:'Oar Strike', cost:1, type:'Attack', rarity:'starter', target:'enemy', dmg:6, art:'oar' },
  { id:'wax_guard', name:'Wax Guard', cost:1, type:'Skill', rarity:'starter', target:'none', block:5, art:'wax' },
  { id:'lantern_swing', name:'Lantern Swing', cost:1, type:'Attack', rarity:'starter', target:'enemy', dmg:4, kindle:2, art:'lantern' },
  { id:'read_current', name:'Read the Current', cost:0, type:'Skill', rarity:'starter', target:'none', draw:1, ink:1, art:'wave' },
  // --- common ---
  { id:'ink_dart', name:'Ink Dart', cost:0, type:'Attack', rarity:'common', target:'enemy', dmg:3, ink:1, art:'ink' },
  { id:'seal_it_shut', name:'Seal It Shut', cost:1, type:'Skill', rarity:'common', target:'enemy', seal:2, block:3, art:'seal' },
  { id:'bucket_splash', name:'Bucket Splash', cost:1, type:'Attack', rarity:'common', target:'all', dmg:3, soak:1, art:'bucket' },
  { id:'steady_hands', name:'Steady Hands', cost:1, type:'Skill', rarity:'common', target:'none', block:7, art:'hands' },
  { id:'second_post', name:'Second Post', cost:1, type:'Skill', rarity:'common', target:'none', draw:2, art:'letters' },
  { id:'hot_wax', name:'Hot Wax', cost:1, type:'Attack', rarity:'common', target:'enemy', dmg:5, seal:1, art:'wax' },
  { id:'kindling', name:'Kindling Letters', cost:0, type:'Skill', rarity:'common', target:'enemy', kindle:3, exhaust:true, art:'flame' },
  { id:'pole_vault', name:'Pole Vault', cost:1, type:'Attack', rarity:'common', target:'enemy', dmg:8, art:'pole' },
  { id:'bail_out', name:'Bail Out', cost:1, type:'Skill', rarity:'common', target:'none', block:4, draw:1, art:'bucket' },
  { id:'wet_ink', name:'Wet Ink', cost:1, type:'Attack', rarity:'common', target:'enemy', dmg:4, soak:2, art:'ink' },
  { id:'toll_receipt', name:'Toll Receipt', cost:0, type:'Skill', rarity:'common', target:'none', block:3, retain:true, art:'receipt' },
  { id:'flood_surge', name:'Flood Surge', cost:2, type:'Attack', rarity:'common', target:'all', dmg:7, art:'wave' },
  // --- uncommon ---
  { id:'return_sender', name:'Return to Sender', cost:1, type:'Attack', rarity:'uncommon', target:'enemy', special:'return_sender', art:'letters' },
  { id:'undertow', name:'Undertow', cost:2, type:'Attack', rarity:'uncommon', target:'enemy', dmg:9, soak:2, draw:1, art:'wave' },
  { id:'wax_armor', name:'Wax Armour', cost:2, type:'Power', rarity:'uncommon', target:'none', power:{current:2}, art:'wax' },
  { id:'brighter_lantern', name:'Brighter Lantern', cost:1, type:'Power', rarity:'uncommon', target:'none', power:{lantern:1}, art:'lantern' },
  { id:'postbag_slam', name:'Postbag Slam', cost:2, type:'Attack', rarity:'uncommon', target:'enemy', dmg:13, art:'bag' },
  { id:'double_delivery', name:'Double Delivery', cost:1, type:'Attack', rarity:'uncommon', target:'enemy', dmg:4, hits:2, art:'letters' },
  { id:'ink_well', name:'Bottomless Inkwell', cost:1, type:'Power', rarity:'uncommon', target:'none', power:{inkPerTurn:1}, art:'ink' },
  { id:'smoke_signal', name:'Smoke Signal', cost:1, type:'Skill', rarity:'uncommon', target:'all', weak:2, art:'smoke' },
  { id:'paper_boat', name:'Paper Boat', cost:0, type:'Skill', rarity:'uncommon', target:'none', block:4, exhaust:true, art:'boat' },
  { id:'storm_lantern', name:'Storm Lantern', cost:2, type:'Attack', rarity:'uncommon', target:'all', dmg:5, kindle:2, art:'lantern' },
  { id:'address_unknown', name:'Address Unknown', cost:1, type:'Skill', rarity:'uncommon', target:'enemy', seal:3, weak:1, art:'seal' },
  { id:'river_muscle', name:'River Muscle', cost:1, type:'Power', rarity:'uncommon', target:'none', power:{strength:1}, art:'oar' },
  { id:'cold_tea', name:'Cold Tea, Warm Hands', cost:0, type:'Skill', rarity:'uncommon', target:'none', energy:1, exhaust:true, art:'tea' },
  // --- rare ---
  { id:'final_delivery', name:'Final Delivery', cost:2, type:'Attack', rarity:'rare', target:'enemy', special:'final_delivery', art:'letters' },
  { id:'the_41st_letter', name:'The 41st Letter', cost:0, type:'Skill', rarity:'rare', target:'none', draw:3, energy:1, exhaust:true, art:'letters' },
  { id:'dawn_breaks', name:'Dawn Breaks Anyway', cost:2, type:'Skill', rarity:'rare', target:'none', heal:6, block:8, exhaust:true, art:'dawn' },
  { id:'burn_the_postbag', name:'Burn the Postbag', cost:2, type:'Attack', rarity:'rare', target:'all', dmg:6, kindle:4, exhaust:true, art:'flame' },
  { id:'miras_promise', name:"Mira's Promise", cost:1, type:'Power', rarity:'rare', target:'none', power:{strength:1,current:1,lantern:1}, art:'lantern' },
  { id:'tidal_lock', name:'Tidal Lock', cost:2, type:'Skill', rarity:'rare', target:'all', soak:3, weak:1, block:6, art:'wave' },
  { id:'express_ferry', name:'Express Ferry', cost:1, type:'Skill', rarity:'rare', target:'none', draw:2, energy:1, art:'boat' },
  // --- curse (added by enemies) ---
  { id:'drowned_letter', name:'Drowned Letter', cost:1, type:'Curse', rarity:'curse', target:'none', special:'drowned_letter', exhaust:true, art:'letters' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const STARTER_DECK = [
  'oar_strike','oar_strike','oar_strike','oar_strike',
  'wax_guard','wax_guard','wax_guard','wax_guard',
  'lantern_swing','read_current',
];
// Upgrade: numbers grow, cost sometimes drops. One rule, readable on the card.
export function upgraded(card) {
  if (!card.up) return card;
  const c = { ...card, name: card.name + '+' };
  if (c.dmg) c.dmg += c.hits > 1 ? 2 : 3;
  if (c.block) c.block += 3;
  if (c.kindle) c.kindle += 1;
  if (c.seal) c.seal += 1;
  if (c.soak) c.soak += 1;
  if (c.draw && c.cost > 0) c.draw += 1;
  if (c.heal) c.heal += 3;
  if (c.power) c.power = Object.fromEntries(Object.entries(c.power).map(([k, v]) => [k, v + 1]));
  if (c.cost >= 2 && !c.dmg && !c.block) c.cost -= 1;
  return c;
}
export function makeCard(id, uid, up = false) {
  return { ...CARD_BY_ID[id], uid, up };
}
export function describeCard(raw) {
  const c = upgraded(raw);
  const parts = [];
  if (c.special === 'return_sender') parts.push(`Deal <b>${c.up ? 7 : 5}</b> damage, plus your current Block.`);
  else if (c.special === 'final_delivery') parts.push(`Deal <b>${c.up ? 12 : 9}</b> damage. Spend all Ink: <b>+4</b> damage per Ink.`);
  else if (c.special === 'drowned_letter') parts.push('It drips. It whispers your name. <span class="kw">Exhaust</span> it for 1 Energy — or carry it.');
  else {
    if (c.dmg) parts.push(`Deal <b>${c.dmg}</b> damage${c.hits > 1 ? ` <b>${c.hits}</b> times` : ''}${c.target === 'all' ? ' to ALL enemies' : ''}.`);
    if (c.block) parts.push(`Gain <b>${c.block}</b> Block.`);
    if (c.kindle) parts.push(`Apply <b>${c.kindle} Kindled</b>${c.target === 'all' ? ' to ALL' : ''} (burns each turn).`);
    if (c.soak) parts.push(`Apply <b>${c.soak} Soaked</b>${c.target === 'all' ? ' to ALL' : ''} (your next hits splash +2 each).`);
    if (c.seal) parts.push(`Apply <b>${c.seal} Wax Seal</b> (+1 damage taken per hit, per Seal).`);
    if (c.weak) parts.push(`Apply <b>${c.weak} Weak</b>${c.target === 'all' ? ' to ALL' : ''} (attacks −25%).`);
    if (c.draw) parts.push(`Draw <b>${c.draw}</b> card${c.draw > 1 ? 's' : ''}.`);
    if (c.energy) parts.push(`Gain <b>${c.energy}</b> Energy.`);
    if (c.ink) parts.push(`Gain <b>${c.ink} Ink</b>.`);
    if (c.heal) parts.push(`Heal <b>${c.heal}</b> HP.`);
    if (c.power?.current) parts.push(`<b>Current ${c.power.current}</b>: gain that much Block each turn.`);
    if (c.power?.lantern) parts.push(`<b>Lantern ${c.power.lantern}</b>: Kindled burns +${c.power.lantern} harder.`);
    if (c.power?.strength) parts.push(`<b>Strength ${c.power.strength}</b>: attacks deal +${c.power.strength}.`);
    if (c.power?.inkPerTurn) parts.push(`Gain <b>${c.power.inkPerTurn} Ink</b> each turn.`);
  }
  if (c.retain) parts.push('<span class="kw">Retain.</span>');
  if (c.exhaust) parts.push('<span class="kw">Exhaust.</span>');
  return parts.join(' ');
}
export const RELICS = [
  { id:'brass_key', name:'Brass Key', icon:'⚿', text:'Start each combat with 6 Block.' },
  { id:'dry_matches', name:'Dry Matches', icon:'✦', text:'Kindled you apply is +1.' },
  { id:'second_lantern', name:'Second Lantern', icon:'☀', text:'+1 Energy on turn 1 of each combat.' },
  { id:'wax_stamp', name:'Wax Stamp', icon:'⬢', text:'Enemies start combat with 1 Wax Seal.' },
  { id:'deep_pockets', name:'Deep Pockets', icon:'✉', text:'Draw 1 extra card on turn 1.' },
  { id:'tide_chart', name:'Tide Chart', icon:'≈', text:'Start each combat with 2 Current.' },
  { id:'ink_stained_gloves', name:'Ink-Stained Gloves', icon:'✒', text:'Start each combat with 2 Ink.' },
  { id:'unsinkable_boat', name:'Unsinkable Boat', icon:'⛵', text:'Heal 4 HP after each combat.' },
  { id:'postmasters_coin', name:"Postmaster's Coin", icon:'◉', text:'Gain 25% more gold.' },
  { id:'glass_float', name:'Glass Float', icon:'○', text:'+10 Max HP. Heal 10 now.' },
  { id:'river_stone', name:'River Stone', icon:'◆', text:'Your first Attack each combat deals +6.' },
  { id:'sealed_orders', name:'Sealed Orders', icon:'✚', text:'Card rewards offer 4 choices.' },
];
export const POTIONS = [
  { id:'hot_soup', name:'Hot Soup', icon:'♨', text:'Heal 12 HP.', heal:12 },
  { id:'second_wind', name:'Second Wind', icon:'↯', text:'Gain 2 Energy and draw 2.', energy:2, draw:2 },
  { id:'lamp_oil', name:'Lamp Oil', icon:'✦', text:'Deal 10 damage and 3 Kindled to ALL enemies.', dmgAll:10, kindleAll:3 },
  { id:'wax_tonic', name:'Wax Tonic', icon:'⬢', text:'Gain 12 Block and 2 Ink.', block:12, ink:2 },
];
export function rewardPool(rng, floor) {
  const pool = CARDS.filter((c) => ['common','uncommon','rare'].includes(c.rarity));
  const weighted = [];
  for (const c of pool) {
    const w = c.rarity === 'common' ? 10 : c.rarity === 'uncommon' ? 5 + Math.floor(floor / 3) : 2 + Math.floor(floor / 4);
    for (let i = 0; i < w; i++) weighted.push(c.id);
  }
  return weighted;
}
