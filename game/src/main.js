// Run flow and input: title → map → rooms → rewards → the Postmaster.
// Combat rules live in combat.js; screens live in render.js; this file conducts.
import { makeRng, seedFromUrl, shotFromUrl } from './rng.js';
import { STARTER_DECK, makeCard, upgraded, RELICS, POTIONS, rewardPool } from './cards.js';
import { makeEnemy, encounterFor } from './enemies.js';
import { generateMap } from './mapgen.js';
import { createCombat, startPlayerTurn, playCard, endPlayerTurn, usePotion, logLine } from './combat.js';
import * as R from './render.js';
import { sfx, setSound, soundOn } from './audio.js';

const stage = document.getElementById('stage');
const overlay = document.getElementById('overlay');
const runstats = document.getElementById('runstats');
const G = {
  screen: 'title', run: null, combat: null, selectedUid: null,
  placeName: '', placeBlurb: '', reward: null, shop: null, event: null,
  pickList: [], pickTitle: '', pickText: '', pickMode: null, overlayKind: null,
};
const PLACES = [
  ['Sunken Sorting Office', 'Pigeonholes full of rain. Something still sorts.'],
  ['Toll Bridge No. 9', 'The toll is exact change, or one memory of dry land.'],
  ['Flooded Arcade', 'Shop signs reflect in black water, all of them OPEN.'],
  ['The Drowned Tramway', 'A bell rings under the surface, patient as debt.'],
  ['Roof of the Old Exchange', 'Gulls hold the high ground and the high prices.'],
  ['Canal of Sealed Doors', 'Every door is waxed shut. One of them is knocking.'],
  ['Postmaster\'s Approach', 'The water here flows uphill, toward his office.'],
];
function newRun(seed) {
  const rng = makeRng(seed);
  let uid = 1;
  const run = {
    seed, rng, hp: 72, maxHp: 72, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => makeCard(id, uid++)),
    relics: [], potions: ['hot_soup'],
    map: generateMap(rng), currentNodeId: null,
    nextUid: () => uid++,
  };
  run.currentNodeId = run.map.startId;
  return run;
}
function render() {
  runstats.innerHTML = R.runStatsHtml(G.run);
  const screens = {
    title: () => R.titleHtml(G.run?.seed ?? seedFromUrl(458)),
    map: () => R.mapHtml(G),
    combat: () => R.combatHtml(G),
    reward: () => R.rewardHtml(G),
    shop: () => R.shopHtml(G),
    event: () => R.eventHtml(G),
    rest: () => R.restHtml(G),
    pick: () => R.pickCardHtml(G),
    victory: () => R.endHtml(G),
    defeat: () => R.endHtml(G),
  };
  stage.innerHTML = (screens[G.screen] || screens.title)();
}
function showOverlay(kind) {
  G.overlayKind = kind;
  overlay.innerHTML = kind === 'deck' && G.run ? R.deckOverlayHtml(G.run) : R.helpOverlayHtml();
  overlay.hidden = false;
}
function hideOverlay() { overlay.hidden = true; G.overlayKind = null; }
function floatFx(fx) {
  const layer = document.getElementById('fxlayer');
  for (const f of fx || []) {
    const el = document.createElement('div');
    el.className = `float-num ${f.cls || ''}`;
    el.textContent = f.text;
    const anchor = f.kind === 'enemy'
      ? document.querySelector(`[data-enemy="${f.id}"]`)
      : document.querySelector('.mira-box');
    const rect = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: 200, width: 0 };
    el.style.left = `${rect.left + rect.width / 2 + (Math.random() * 36 - 18)}px`;
    el.style.top = `${rect.top + 70}px`;
    layer.appendChild(el);
    if (f.kind === 'enemy' && anchor) {
      anchor.classList.remove('hit'); void anchor.offsetWidth; anchor.classList.add('hit');
    }
    setTimeout(() => el.remove(), 1100);
  }
}
function startRun(seed) {
  G.run = newRun(seed);
  G.combat = null; G.selectedUid = null;
  G.screen = 'map';
  sfx.bell();
  render();
}
function enterNode(node) {
  const run = G.run;
  run.currentNodeId = node.id;
  node.done = true;
  run.floor = node.row + 1;
  G.selectedUid = null;
  if (['battle', 'elite', 'boss'].includes(node.type)) {
    const ids = encounterFor(run.rng, run.floor, node.type);
    const enemies = ids.map((id) => makeEnemy(id, run.rng, run.floor));
    G.combat = createCombat(run, enemies);
    const place = PLACES[Math.min(PLACES.length - 1, Math.max(0, run.floor - 1))];
    G.placeName = node.type === 'boss' ? 'The Dead Letter Office' : place[0];
    G.placeBlurb = node.type === 'boss'
      ? 'He is stamping something. It has your name on it.'
      : enemies.map((e) => e.blurb).join(' ');
    startPlayerTurn(run, G.combat);
    logLine(G.combat, node.type === 'boss'
      ? '<b>The Postmaster</b> looks up. “You are late,” he says, “by forty-one letters.”'
      : `You row into <b>${G.placeName}</b>.`);
    G.screen = 'combat';
    sfx.bell();
  } else if (node.type === 'shop') { makeShop(); G.screen = 'shop'; }
  else if (node.type === 'rest') { G.screen = 'rest'; }
  else if (node.type === 'treasure') { makeReward('treasure'); G.screen = 'reward'; }
  else { makeEvent(); G.screen = 'event'; }
  render();
}
function randomRelic(run) {
  const owned = new Set(run.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? run.rng.pick(pool) : null;
}
function grantRelic(run, relic) {
  if (!relic) return;
  run.relics.push(relic.id);
  if (relic.id === 'glass_float') { run.maxHp += 10; run.hp = Math.min(run.maxHp, run.hp + 10); }
}
function rewardCards(run, n) {
  const pool = rewardPool(run.rng, run.floor);
  const ids = [];
  while (ids.length < n) {
    const id = run.rng.pick(pool);
    if (!ids.includes(id)) ids.push(id);
  }
  return ids.map((id) => makeCard(id, run.nextUid()));
}
function makeReward(kind) {
  const run = G.run;
  const elite = kind === 'elite', boss = kind === 'boss', treasure = kind === 'treasure';
  let gold = treasure ? run.rng.int(60, 95) : elite ? run.rng.int(38, 55) : run.rng.int(16, 30);
  if (run.relics.includes('postmasters_coin')) gold = Math.round(gold * 1.25);
  run.gold += gold;
  const relic = (elite || treasure || boss) ? randomRelic(run) : null;
  grantRelic(run, relic);
  let potion = null;
  if (run.potions.length < 3 && run.rng.chance(elite ? 0.8 : 0.35)) {
    potion = run.rng.pick(POTIONS);
    run.potions.push(potion.id);
  }
  let healed = 0;
  if (run.relics.includes('unsinkable_boat') && !treasure) {
    healed = Math.min(4, run.maxHp - run.hp);
    run.hp += healed;
  }
  G.reward = {
    title: treasure ? '✦ A Sealed Strongbox' : boss ? '☀ The Last Delivery' : elite ? '★ Elite Down' : 'The Water Settles',
    text: treasure
      ? 'Inside: gold, a relic wrapped in oilcloth, and a note — “for whoever rows next.”'
      : 'The toll-keeper goes under. The river, briefly, is only a river.',
    gold, relic, potion, healed,
    cards: rewardCards(run, run.relics.includes('sealed_orders') ? 4 : 3),
    after: boss ? 'victory' : 'map',
  };
}
function makeShop() {
  const run = G.run;
  const cards = rewardCards(run, 4).map((card) => ({
    card, sold: false,
    price: card.rarity === 'rare' ? run.rng.int(140, 175)
      : card.rarity === 'uncommon' ? run.rng.int(75, 105) : run.rng.int(45, 65),
  }));
  G.shop = {
    cards, relic: randomRelic(run) || RELICS[0], relicPrice: run.rng.int(150, 190),
    relicSold: false, potion: run.rng.pick(POTIONS), potionSold: false, removed: false,
  };
}
const EVENTS = [
  {
    id: 'shrine', art: 'shrine', title: 'Shrine of the Dry Saint',
    text: 'A shrine above the waterline, candles somehow lit. The saint holds an umbrella over a bowl of coins. ' +
      'The plaque reads: <i>LEAVE WHAT YOU CAN. TAKE WHAT YOU MUST. THE RIVER AUDITS BOTH.</i>',
    choices: [
      { label: 'Leave ◉ 40 — heal 18 HP', run(run) { if (run.gold < 40) return 'Not enough gold. The saint understands; the river does not.'; run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warmth, briefly, is a place.'; } },
      { label: 'Take the coins — gain ◉ 70, add a Drowned Letter', run(run) { run.gold += 70; run.deck.push(makeCard('drowned_letter', run.nextUid())); return 'The coins are warm. The letter in your bag is not.'; } },
      { label: 'Row on', run() { return 'Some audits are not worth attending.'; } },
    ],
  },
  {
    id: 'whale', art: 'whale', title: 'The Postal Whale',
    text: 'A whale surfaces beside the ferry, a brass mailbox bolted to its back, barnacles spelling ' +
      '<i>FRAGILE</i>. It opens one enormous eye. Inside the mailbox: something that glows.',
    choices: [
      { label: 'Reach in — gain a random Rare card, lose 6 HP', run(run) { run.hp -= 6; const rares = ['final_delivery','the_41st_letter','burn_the_postbag','express_ferry','tidal_lock']; const id = run.rng.pick(rares); run.deck.push(makeCard(id, run.nextUid())); return 'Teeth, briefly. Then treasure.'; } },
      { label: 'Feed it a letter — heal 12 HP', run(run) { run.hp = Math.min(run.maxHp, run.hp + 12); return 'It sings, very low, in what might be gratitude.'; } },
      { label: 'Row on', run() { return 'The whale sinks, mailbox and all, like a full stop.'; } },
    ],
  },
  {
    id: 'door', art: 'door', title: 'A Door, Standing in the Water',
    text: 'No house. No wall. Just a door, upright in the canal, with a letter slot at exactly lantern height. ' +
      'From the slot comes the sound of someone <i>sorting</i>.',
    choices: [
      { label: 'Post a card through — remove a random starter card, gain ◉ 50', run(run) { const i = run.deck.findIndex((c) => c.rarity === 'starter'); if (i >= 0) run.deck.splice(i, 1); run.gold += 50; return 'A coin slides back out. Fair trade, says the dark.'; } },
      { label: 'Knock three times — upgrade a random card', run(run) { const pool = run.deck.filter((c) => !c.up && c.rarity !== 'curse'); if (pool.length) run.rng.pick(pool).up = true; return 'The slot glows. Your letter comes back sharper.'; } },
      { label: 'Row on, quickly', run() { return 'Behind you, very faintly: sorting.'; } },
    ],
  },
];
function makeEvent() { G.event = G.run.rng.pick(EVENTS); }
function afterCombat() {
  const run = G.run, c = G.combat;
  if (run.hp <= 0) { G.screen = 'defeat'; sfx.lose(); render(); return; }
  if (c.won) {
    const node = run.map.byId[run.currentNodeId];
    makeReward(node.type);
    G.screen = 'reward';
    sfx.win();
    render();
  }
}
function tryPlayCard(uid) {
  const c = G.combat;
  const card = c.hand.find((x) => x.uid === uid);
  if (!card) return;
  const up = upgraded(card);
  if (c.energy < up.cost) { logLine(c, `Not enough Energy for <b>${up.name}</b> (needs ${up.cost}).`); render(); return; }
  if (up.target === 'enemy') {
    const alive = c.enemies.filter((e) => e.hp > 0);
    if (alive.length === 1) { resolvePlay(uid, alive[0].id); return; }
    G.selectedUid = G.selectedUid === uid ? null : uid;
    sfx.click(); render(); return;
  }
  resolvePlay(uid, null);
}
function resolvePlay(uid, targetId) {
  const fx = playCard(G.run, G.combat, uid, targetId);
  G.selectedUid = null;
  if (fx) {
    sfx.play();
    if (fx.some((f) => f.kind === 'enemy')) sfx.hit();
    render(); floatFx(fx);
    if (G.combat.over) setTimeout(afterCombat, 650);
  } else render();
}
function doEndTurn() {
  if (G.screen !== 'combat' || G.combat.over) return;
  G.selectedUid = null;
  const fx = endPlayerTurn(G.run, G.combat);
  sfx.bell();
  render(); floatFx(fx);
  if (G.run.hp <= 0 || G.combat.over) setTimeout(afterCombat, 750);
}
const actions = {
  'new-run': () => startRun(Math.floor(Math.random() * 900000) + 1000),
  'help': () => showOverlay('help'),
  'close-overlay': () => hideOverlay(),
  'node': (el) => { const n = G.run.map.byId[el.dataset.node]; if (n) enterNode(n); },
  'card': (el) => tryPlayCard(Number(el.dataset.uid)),
  'target': (el) => { if (G.selectedUid) resolvePlay(G.selectedUid, el.dataset.target); },
  'end-turn': () => doEndTurn(),
  'potion': (el) => {
    const i = Number(el.dataset.index);
    const potion = POTIONS.find((p) => p.id === G.run.potions[i]);
    if (!potion || G.screen !== 'combat') return;
    G.run.potions.splice(i, 1);
    const fx = usePotion(G.run, G.combat, potion);
    sfx.heal(); render(); floatFx(fx);
    if (G.combat.over) setTimeout(afterCombat, 650);
  },
  'reward-card': (el) => {
    const card = G.reward.cards.find((x) => x.uid === Number(el.dataset.uid));
    if (card) { G.run.deck.push(card); sfx.coin(); }
    G.screen = G.reward.after;
    render();
  },
  'skip-reward': () => { G.screen = G.reward.after; render(); },
  'buy-card': (el) => {
    const item = G.shop.cards[Number(el.dataset.index)];
    if (item && !item.sold && G.run.gold >= item.price) {
      G.run.gold -= item.price; item.sold = true; G.run.deck.push(item.card); sfx.coin();
    }
    render();
  },
  'buy-relic': () => {
    if (!G.shop.relicSold && G.run.gold >= G.shop.relicPrice) {
      G.run.gold -= G.shop.relicPrice; G.shop.relicSold = true;
      grantRelic(G.run, G.shop.relic); sfx.coin();
    }
    render();
  },
  'buy-potion': () => {
    if (!G.shop.potionSold && G.run.gold >= 40 && G.run.potions.length < 3) {
      G.run.gold -= 40; G.shop.potionSold = true; G.run.potions.push(G.shop.potion.id); sfx.coin();
    }
    render();
  },
  'remove-card': () => {
    if (G.shop.removed || G.run.gold < 75) return;
    G.pickMode = 'remove'; G.pickList = [...G.run.deck];
    G.pickTitle = '✂ Remove a Card';
    G.pickText = 'The toll-keeper feeds it to the river, respectfully. Choose one card to remove forever (◉ 75).';
    G.screen = 'pick'; render();
  },
  'leave': () => { G.screen = 'map'; render(); },
  'event-choice': (el) => {
    const choice = G.event.choices[Number(el.dataset.index)];
    const note = choice.run(G.run);
    if (G.run.hp <= 0) { G.screen = 'defeat'; render(); return; }
    G.event = {
      title: G.event.title, art: G.event.art,
      text: `<i>${note}</i>`,
      choices: [{ label: 'Row on ⏵', run() { return ''; }, toMap: true }],
    };
    render();
    const btn = stage.querySelector('[data-action="event-choice"]');
    if (btn) btn.onclick = () => { G.screen = 'map'; render(); };
  },
  'rest-heal': () => {
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + Math.round(G.run.maxHp * 0.3));
    sfx.heal(); G.screen = 'map'; render();
  },
  'rest-upgrade': () => {
    G.pickMode = 'upgrade';
    G.pickList = G.run.deck.filter((c) => !c.up && c.rarity !== 'curse');
    G.pickTitle = '✒ Upgrade a Card';
    G.pickText = 'By lantern-light, Mira rewrites one letter until every word pulls its weight. Upgraded cards gain a +.';
    G.screen = 'pick'; render();
  },
  'pick-card': (el) => {
    const uid = Number(el.dataset.uid);
    if (G.pickMode === 'remove') {
      const i = G.run.deck.findIndex((c) => c.uid === uid);
      if (i >= 0 && G.run.gold >= 75) { G.run.deck.splice(i, 1); G.run.gold -= 75; G.shop.removed = true; }
      G.screen = 'shop';
    } else {
      const card = G.run.deck.find((c) => c.uid === uid);
      if (card) card.up = true;
      sfx.heal();
      G.screen = 'map';
    }
    render();
  },
  'pick-cancel': () => { G.screen = G.pickMode === 'remove' ? 'shop' : 'rest'; render(); },
};
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) { actions[el.dataset.action](el, ev); return; }
  if (ev.target === overlay) hideOverlay();
});
document.getElementById('btn-deck').addEventListener('click', () => { if (G.run) showOverlay('deck'); });
document.getElementById('btn-map').addEventListener('click', () => {
  if (G.run && ['reward','shop','event','rest','pick'].includes(G.screen)) return;
  if (G.run && G.screen !== 'combat') { G.screen = 'map'; hideOverlay(); render(); }
  else if (G.run) showOverlay('help');
});
document.getElementById('btn-help').addEventListener('click', () => showOverlay('help'));
document.getElementById('btn-sound').addEventListener('click', (ev) => {
  setSound(!soundOn());
  ev.target.textContent = soundOn() ? 'Sound on' : 'Sound off';
  if (soundOn()) sfx.click();
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { hideOverlay(); G.selectedUid = null; if (G.screen === 'combat') render(); return; }
  if (!overlay.hidden) return;
  const k = ev.key.toLowerCase();
  if (k === 'd' && G.run) showOverlay('deck');
  else if (k === 'h') showOverlay('help');
  else if (k === 'm' && G.run && G.screen !== 'combat') { G.screen = 'map'; render(); }
  else if (k === 'e') doEndTurn();
  else if (/^[1-9]$/.test(k) && G.screen === 'combat') {
    const card = G.combat.hand[Number(k) - 1];
    if (card) tryPlayCard(card.uid);
  }
});
// ---- deterministic screenshot states (?shot=…&seed=…): real renders of real states ----
function shotSetup(kind, seed) {
  const run = newRun(seed);
  G.run = run;
  run.floor = 4; run.hp = 54; run.gold = 137;
  run.relics = ['brass_key', 'dry_matches', 'wax_stamp'];
  run.potions = ['hot_soup', 'lamp_oil'];
  const extra = ['storm_lantern','seal_it_shut','double_delivery','ink_well','undertow','hot_wax'];
  for (const id of extra) run.deck.push(makeCard(id, run.nextUid()));
  run.deck[0].up = true;
  if (kind === 'map') {
    // Walk a plausible road so the map shows history, choices and the boss.
    let node = run.map.byId[run.map.startId];
    for (let step = 0; step < 3; step++) {
      const nexts = node.next.map((id) => run.map.byId[id]);
      node = nexts[Math.min(1, nexts.length - 1)];
      node.done = true;
    }
    run.currentNodeId = node.id;
    run.floor = node.row + 1;
    G.screen = 'map';
  } else if (kind === 'reward') {
    run.floor = 5;
    G.reward = {
      title: '★ Elite Down — Captain Ledger',
      text: 'His book floats open at your page. The debt, it turns out, was never yours.',
      gold: 48, relic: RELICS.find((r) => r.id === 'second_lantern'),
      potion: POTIONS.find((p) => p.id === 'second_wind'), healed: 0,
      cards: ['final_delivery','storm_lantern','the_41st_letter'].map((id) => makeCard(id, run.nextUid())),
      after: 'map',
    };
    G.screen = 'reward';
  } else {
    const boss = kind === 'boss';
    run.floor = boss ? 9 : 4;
    const enemies = boss
      ? [makeEnemy('postmaster', run.rng, 9)]
      : [makeEnemy('wax_widow', run.rng, 4), makeEnemy('ink_squid', run.rng, 4)];
    if (boss) { enemies[0].hp = 96; enemies[0].kindled = 3; enemies[0].seal = 2; }
    else { enemies[0].hp = 31; enemies[0].kindled = 2; enemies[0].seal = 2; enemies[1].soaked = 2; }
    G.combat = createCombat(run, enemies);
    G.placeName = boss ? 'The Dead Letter Office' : 'Canal of Sealed Doors';
    G.placeBlurb = enemies.map((e) => e.blurb).join(' ');
    startPlayerTurn(run, G.combat);
    G.combat.turn = boss ? 4 : 3;
    G.combat.ink = 3;
    G.combat.block = 8;
    G.combat.current = 2;
    const handIds = boss
      ? ['final_delivery','storm_lantern','seal_it_shut','express_ferry','wax_guard']
      : ['storm_lantern','double_delivery','seal_it_shut','read_current','hot_wax'];
    G.combat.hand = handIds.map((id) => makeCard(id, run.nextUid(), id === 'hot_wax'));
    logLine(G.combat, boss
      ? '<b>The Postmaster</b> is Kindled 3 and Sealed twice — every hit lands harder.'
      : 'Wax Widow burns (Kindled 2). The Squid is Soaked: your next hits splash +2.');
    logLine(G.combat, 'Intents are showing: block the kiss, or race the stamps.');
    G.screen = 'combat';
  }
  render();
}
const shot = shotFromUrl();
if (shot) shotSetup(shot, seedFromUrl(458));
else { G.run = null; render(); }
