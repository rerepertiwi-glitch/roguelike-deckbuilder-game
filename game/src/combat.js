// Combat rules, kept apart from rendering: play a card, end a turn, take a hit.
// Every number the player sees (intents included) is decided here, in the open.
import { upgraded, makeCard } from './cards.js';
import { chooseIntent } from './enemies.js';

export function createCombat(run, enemies) {
  const c = {
    enemies, turn: 0, energy: 0, maxEnergy: 3, ink: 0,
    drawPile: run.rng.shuffle(run.deck.map((card) => ({ ...card }))),
    hand: [], discard: [], exhaust: [],
    block: 0, strength: 0, current: 0, lantern: 0, inkPerTurn: 0, weak: 0,
    firstAttackBonus: run.relics.includes('river_stone') ? 6 : 0,
    log: [], over: false, won: false,
  };
  if (run.relics.includes('brass_key')) c.block += 6;
  if (run.relics.includes('tide_chart')) c.current += 2;
  if (run.relics.includes('ink_stained_gloves')) c.ink += 2;
  if (run.relics.includes('wax_stamp')) for (const e of enemies) e.seal += 1;
  for (const e of enemies) chooseIntent(e, run.rng);
  return c;
}
export function logLine(c, text) {
  c.log.unshift(text);
  c.log = c.log.slice(0, 3);
}
export function startPlayerTurn(run, c) {
  c.turn += 1;
  c.block = c.current > 0 && c.turn > 1 ? c.current : (c.turn === 1 ? c.block : 0);
  if (c.turn > 1 && c.current > 0) logLine(c, `The current carries you: <b>+${c.current} Block</b>.`);
  c.energy = c.maxEnergy + (c.turn === 1 && run.relics.includes('second_lantern') ? 1 : 0);
  c.ink += c.inkPerTurn;
  if (c.weak > 0) c.weak -= 1;
  const drawN = 5 + (c.turn === 1 && run.relics.includes('deep_pockets') ? 1 : 0);
  drawCards(run, c, drawN);
}
export function drawCards(run, c, n) {
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) break;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      logLine(c, 'You shuffle the discard back into the postbag.');
    }
    if (c.hand.length >= 10) break;
    c.hand.push(c.drawPile.pop());
  }
}
function damageEnemy(run, c, enemy, base, fx) {
  if (enemy.hp <= 0) return 0;
  let dmg = base + c.strength + (c.firstAttackBonus || 0);
  c.firstAttackBonus = 0;
  if (enemy.soaked > 0) { dmg += 2; enemy.soaked -= 1; }
  dmg += enemy.seal;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  fx.push({ kind:'enemy', id:enemy.id, text:`−${dealt}`, cls: dealt > 0 ? '' : 'block' });
  if (enemy.hp <= 0) logLine(c, `<b>${enemy.name}</b> goes under, still clutching a receipt.`);
  return dealt;
}
export function canPlay(c, card) {
  return !c.over && c.energy >= upgraded(card).cost;
}
export function playCard(run, c, cardUid, targetId) {
  const idx = c.hand.findIndex((x) => x.uid === cardUid);
  if (idx < 0) return null;
  const raw = c.hand[idx];
  const card = upgraded(raw);
  if (!canPlay(c, raw)) return null;
  const targets = card.target === 'all'
    ? c.enemies.filter((e) => e.hp > 0)
    : card.target === 'enemy'
      ? c.enemies.filter((e) => e.id === targetId && e.hp > 0)
      : [];
  if (card.target === 'enemy' && targets.length === 0) return null;
  c.energy -= card.cost;
  c.hand.splice(idx, 1);
  const fx = [];
  const kindleBonus = run.relics.includes('dry_matches') ? 1 : 0;
  if (card.special === 'drowned_letter') {
    logLine(c, 'You burn the Drowned Letter unread. The whispering stops.');
  } else if (card.special === 'return_sender') {
    const base = (card.up ? 7 : 5) + c.block;
    for (const e of targets) damageEnemy(run, c, e, base, fx);
    logLine(c, `<b>Return to Sender</b> hits for ${base} — postage due.`);
  } else if (card.special === 'final_delivery') {
    const spent = c.ink; c.ink = 0;
    const base = (card.up ? 12 : 9) + spent * 4;
    for (const e of targets) damageEnemy(run, c, e, base, fx);
    logLine(c, `<b>Final Delivery</b>: ${base} damage, signed for in ${spent} Ink.`);
  } else {
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++)
      for (const e of targets) if (card.dmg) damageEnemy(run, c, e, card.dmg, fx);
    for (const e of targets) {
      if (card.kindle) e.kindled += card.kindle + kindleBonus;
      if (card.soak) e.soaked += card.soak;
      if (card.seal) e.seal += card.seal;
      if (card.weak) e.weak += card.weak;
    }
    if (card.block) { c.block += card.block; fx.push({ kind:'mira', text:`+${card.block} Block`, cls:'block' }); }
    if (card.heal) {
      run.hp = Math.min(run.maxHp, run.hp + card.heal);
      fx.push({ kind:'mira', text:`+${card.heal} HP`, cls:'heal' });
    }
    if (card.energy) c.energy += card.energy;
    if (card.ink) c.ink += card.ink;
    if (card.power) {
      c.strength += card.power.strength || 0;
      c.current += card.power.current || 0;
      c.lantern += card.power.lantern || 0;
      c.inkPerTurn += card.power.inkPerTurn || 0;
    }
    if (card.draw) drawCards(run, c, card.draw);
    logLine(c, `You play <b>${card.name}</b>.`);
  }
  if (card.type === 'Power' || card.exhaust) c.exhaust.push(raw);
  else c.discard.push(raw);
  checkEnd(c);
  return fx;
}
export function usePotion(run, c, potion) {
  const fx = [];
  if (potion.heal) {
    run.hp = Math.min(run.maxHp, run.hp + potion.heal);
    fx.push({ kind:'mira', text:`+${potion.heal} HP`, cls:'heal' });
  }
  if (potion.energy) c.energy += potion.energy;
  if (potion.draw) drawCards(run, c, potion.draw);
  if (potion.block) c.block += potion.block;
  if (potion.ink) c.ink += potion.ink;
  if (potion.dmgAll) for (const e of c.enemies.filter((x) => x.hp > 0)) {
    damageEnemy(run, c, e, potion.dmgAll, fx);
    if (potion.kindleAll) e.kindled += potion.kindleAll;
  }
  logLine(c, `You use <b>${potion.name}</b>.`);
  checkEnd(c);
  return fx;
}
function hurtMira(run, c, rawDmg, fx, sourceName) {
  const blocked = Math.min(c.block, rawDmg);
  c.block -= blocked;
  const dealt = rawDmg - blocked;
  run.hp -= dealt;
  fx.push({ kind:'mira', text: dealt > 0 ? `−${dealt}` : 'Blocked', cls: dealt > 0 ? 'hurt' : 'block' });
  if (dealt > 0) logLine(c, `<b>${sourceName}</b> hits you for ${dealt}.`);
  else logLine(c, `Your Block turns <b>${sourceName}</b> aside.`);
  return dealt;
}
export function endPlayerTurn(run, c) {
  const fx = [];
  // Retained cards stay; the rest of the hand goes to discard.
  const kept = [];
  for (const card of c.hand) (upgraded(card).retain ? kept : c.discard).push(card);
  c.hand = kept;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    // Kindled burns before the enemy acts — kill it with fire, skip its turn.
    if (enemy.kindled > 0) {
      const burn = enemy.kindled + c.lantern;
      enemy.hp -= burn;
      fx.push({ kind:'enemy', id:enemy.id, text:`−${burn} 🔥`, cls:'' });
      logLine(c, `<b>${enemy.name}</b> burns for ${burn} (Kindled).`);
      enemy.kindled = Math.max(0, enemy.kindled - 1);
      if (enemy.hp <= 0) { logLine(c, `<b>${enemy.name}</b> goes under, still clutching a receipt.`); continue; }
    }
    enemy.block = 0;
    const m = enemy.intent;
    if (m.kind === 'attack') {
      const each = Math.max(0, Math.floor((m.dmg + enemy.strength) * (enemy.weak > 0 ? 0.75 : 1)));
      for (let h = 0; h < (m.hits || 1); h++) {
        hurtMira(run, c, each, fx, enemy.name);
        if (run.hp <= 0) break;
      }
    } else if (m.kind === 'defend') {
      enemy.block += m.block;
      logLine(c, `<b>${enemy.name}</b> gains ${m.block} Block.`);
    } else if (m.kind === 'buff') {
      enemy.strength += m.strength;
      logLine(c, `<b>${enemy.name}</b> grows stronger (+${m.strength} Strength).`);
    } else if (m.kind === 'debuff') {
      if (m.curse) {
        for (let i = 0; i < m.curse; i++) c.discard.push(makeCard('drowned_letter', run.nextUid()));
        logLine(c, `<b>${enemy.name}</b> files ${m.curse} Drowned Letter${m.curse > 1 ? 's' : ''} into your discard.`);
      }
      if (m.weak) { c.weak += m.weak; logLine(c, `Fog in your eyes: you are <b>Weak ${m.weak}</b>.`); }
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    chooseIntent(enemy, run.rng);
    if (run.hp <= 0) break;
  }
  checkEnd(c);
  if (!c.over && run.hp > 0) startPlayerTurn(run, c);
  return fx;
}
export function checkEnd(c) {
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; c.won = true; }
}
