// Rendering: every screen is a string built from run state; main.js owns input.
// Screenshots must read at a glance, so numbers are big and intents wear words.
import { describeCard, upgraded, RELICS, POTIONS } from './cards.js';
import { intentText } from './enemies.js';
import { NODE_META } from './mapgen.js';
import { titleScene, miraPortrait, enemyPortrait, cardArt, eventArt } from './art.js';
import { canPlay } from './combat.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
export function cardHtml(card, opts = {}) {
  const c = upgraded(card);
  const cls = ['card', `rarity-${c.rarity}`, opts.small ? 'small' : '',
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  const action = opts.action ? `data-action="${opts.action}" data-uid="${card.uid}"` : '';
  return `<button type="button" class="${cls}" ${action} ${opts.disabled ? 'disabled' : ''}
    aria-label="${esc(c.name)}, cost ${c.cost}">
    <span class="cost">${c.cost}</span>
    <div class="cname">${esc(c.name)}</div>
    <div class="ctype"><span>${c.type}</span><span>${c.rarity}</span></div>
    <div class="cart">${cardArt(c.art)}</div>
    <div class="ctext">${describeCard(card)}</div>
    ${opts.key ? `<span class="keyhint">${opts.key}</span>` : ''}
  </button>`;
}
export function runStatsHtml(run) {
  if (!run) return '';
  return `
    <span class="stat hp">♥ <b>${Math.max(0, run.hp)}/${run.maxHp}</b></span>
    <span class="stat gold">◉ <b>${run.gold}</b> gold</span>
    <span class="stat">Floor <b>${run.floor}</b>/9</span>
    <span class="stat">Deck <b>${run.deck.length}</b></span>
    <span class="stat">Seed <b>${run.seed}</b></span>`;
}
export function titleHtml(seed) {
  return `<section class="title-scene">${titleScene()}
    <div class="title-card">
      <h2>Mira Rows the<br>Drowned Post</h2>
      <p>4:58 a.m. The canal took the street, the street took the post office,
      and the post office took everyone who worked there. Mira rows what is left:
      <b>forty-one letters</b>, one lantern, and a deck she builds from the flood.</p>
      <p class="twist">The last letter is addressed to her. It is in her own handwriting.
      She does not remember writing it.</p>
      <div class="feature-strip">
        <span class="feature"><b>38 cards</b> · ink, wax, current, fire</span>
        <span class="feature"><b>Read intents</b> before they land</span>
        <span class="feature"><b>Branching map</b> · elites, shops, shrines</span>
        <span class="feature"><b>12 relics</b> · potions · upgrades</span>
      </div>
      <p><button class="btn primary big" data-action="new-run">⛵ Row out — new run</button></p>
      <p class="seedline">Seed ${seed} · keyboard &amp; mouse · a run is about ten minutes ·
      <button class="btn" data-action="help">How to row</button></p>
    </div></section>`;
}
function statusChips(c) {
  const chips = [];
  if (c.block > 0) chips.push(`<span class="chip block">🛡 Block ${c.block}</span>`);
  if (c.strength) chips.push(`<span class="chip buff">Strength +${c.strength}</span>`);
  if (c.current) chips.push(`<span class="chip buff">≈ Current ${c.current}</span>`);
  if (c.lantern) chips.push(`<span class="chip buff">☀ Lantern +${c.lantern}</span>`);
  if (c.inkPerTurn) chips.push(`<span class="chip ink">✒ Ink +${c.inkPerTurn}/turn</span>`);
  if (c.weak > 0) chips.push(`<span class="chip debuff">Weak ${c.weak}</span>`);
  return chips.join('') || '<span class="chip">No statuses</span>';
}
function enemyHtml(enemy, targetable) {
  const intent = intentText(enemy);
  const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const chips = [];
  if (enemy.block > 0) chips.push(`<span class="chip block">🛡 ${enemy.block}</span>`);
  if (enemy.kindled) chips.push(`<span class="chip" style="border-color:#ff7a45;color:#fdba74">🔥 Kindled ${enemy.kindled}</span>`);
  if (enemy.soaked) chips.push(`<span class="chip buff">💧 Soaked ${enemy.soaked}</span>`);
  if (enemy.seal) chips.push(`<span class="chip" style="border-color:#e5484d;color:#fecaca">⬢ Seal ${enemy.seal}</span>`);
  if (enemy.strength) chips.push(`<span class="chip debuff">Strength +${enemy.strength}</span>`);
  if (enemy.weak) chips.push(`<span class="chip buff">Weak ${enemy.weak}</span>`);
  return `<div class="enemy ${targetable ? 'targetable' : ''}" data-enemy="${enemy.id}"
      ${targetable ? `data-action="target" data-target="${enemy.id}" role="button" tabindex="0"` : ''}
      title="${esc(enemy.blurb)}">
    ${enemyPortrait(enemy)}
    <div class="ename">${esc(enemy.name)}${enemy.elite ? ' ★' : ''}${enemy.boss ? ' ♛' : ''}</div>
    <div class="hpbar ehp"><i style="width:${pct}%"></i><span>♥ ${Math.max(0, enemy.hp)}/${enemy.maxHp}</span></div>
    <div><span class="intent ${intent.cls || ''}"><span class="ic">${intent.icon}</span>${esc(intent.text)}</span></div>
    <div class="status-row" style="justify-content:center">${chips.join('')}</div>
  </div>`;
}
export function combatHtml(G) {
  const { run, combat: c } = G;
  const selected = c.hand.find((x) => x.uid === G.selectedUid);
  const needsTarget = selected && upgraded(selected).target === 'enemy';
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return r ? `<span class="relic" title="${esc(r.text)}">${r.icon} ${esc(r.name)}</span>` : '';
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return `<button type="button" class="potion" data-action="potion" data-index="${i}" title="${esc(p.name)}: ${esc(p.text)}">
      <span class="flask">${p.icon}</span>${esc(p.name)}</button>`;
  }).join('') || '<span class="chip">No potions</span>';
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: 'card', key: i + 1, selected: card.uid === G.selectedUid,
    unplayable: !canPlay(c, card),
  })).join('') || '<p class="screen-sub">Your hand is empty. The river provides; end the turn.</p>';
  return `
  <div class="combat-grid">
    <aside class="panel mira-box">
      ${miraPortrait()}
      <div class="hpbar"><i style="width:${hpPct}%"></i><span>♥ Mira ${Math.max(0, run.hp)}/${run.maxHp}</span></div>
      <div class="status-row">${statusChips(c)}</div>
      <div class="energy-orb" aria-label="Energy ${c.energy} of ${c.maxEnergy}">
        <span class="num">${c.energy}</span><span class="lbl">Energy</span></div>
      <div style="text-align:center"><span class="chip ink">✒ Ink ${c.ink}</span></div>
      <div class="piles">
        <div class="pile"><b>${c.drawPile.length}</b>Draw pile</div>
        <div class="pile"><b>${c.discard.length}</b>Discard</div>
        <div class="pile"><b>${c.exhaust.length}</b>Exhaust</div>
      </div>
      <div class="potions">${potions}</div>
      <div class="relic-row">${relics}</div>
    </aside>
    <section class="arena">
      <div class="arena-head">
        <div class="where">${esc(G.placeName)}<small>${esc(G.placeBlurb)}</small></div>
        <span class="turn-badge">Turn ${c.turn} · Floor ${run.floor}/9</span>
      </div>
      <div class="enemies">${c.enemies.filter((e) => e.hp > 0).map((e) => enemyHtml(e, needsTarget)).join('')}</div>
      <div class="combat-log">${c.log.map((l) => `<div>${l}</div>`).join('') || 'The water slaps the hull. Your move, Mira.'}</div>
    </section>
  </div>
  <section class="hand-zone">
    <div class="hand-head">
      <span class="lbl">✉ Your hand (${c.hand.length}) — deck of ${run.deck.length}</span>
      ${needsTarget ? `<span class="target-note">Now click a glowing enemy to deliver “${esc(upgraded(selected).name)}”.</span>` : '<span class="target-note">Click a card to play it. Attack cards ask for a target.</span>'}
      <button type="button" class="btn primary end-turn" data-action="end-turn">End turn ⏵ <kbd>E</kbd></button>
    </div>
    <div class="hand">${hand}</div>
  </section>`;
}
export function mapHtml(G) {
  const { run } = G;
  const map = run.map;
  const avail = new Set(map.byId[run.currentNodeId].next);
  const edges = [];
  for (const n of map.nodes) for (const nextId of n.next) {
    const m = map.byId[nextId];
    const live = n.id === run.currentNodeId;
    const walked = n.done && m.done;
    edges.push(`<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}"
      stroke="${live ? '#ffb347' : walked ? '#2dd4bf' : '#3d6478'}" stroke-width="${live ? 4 : 2.4}"
      stroke-dasharray="${live || walked ? '0' : '6 7'}" opacity="${live || walked ? .95 : .65}"/>`);
  }
  const nodes = map.nodes.map((n) => {
    const meta = NODE_META[n.type];
    const isAvail = avail.has(n.id);
    const isHere = n.id === run.currentNodeId;
    const r = n.type === 'boss' ? 34 : n.type === 'start' ? 27 : 24;
    return `<g class="map-node ${isAvail ? 'avail' : ''}" ${isAvail ? `data-action="node" data-node="${n.id}" role="button" tabindex="0"` : ''}>
      ${isAvail ? `<circle cx="${n.x}" cy="${n.y}" r="${r + 9}" fill="none" stroke="#ffb347" stroke-width="2" opacity=".55">
        <animate attributeName="r" values="${r + 5};${r + 12};${r + 5}" dur="1.6s" repeatCount="indefinite"/></circle>` : ''}
      <circle class="core" cx="${n.x}" cy="${n.y}" r="${r}"
        fill="${n.done ? '#134e4a' : isHere ? '#7c4a03' : '#10293e'}"
        stroke="${isHere ? '#ffb347' : meta.color}" stroke-width="${isHere ? 3.4 : 2.2}"/>
      <text x="${n.x}" y="${n.y + 7}" text-anchor="middle" font-size="${n.type === 'boss' ? 27 : 20}" fill="${meta.color}">${meta.icon}</text>
      <text x="${n.x}" y="${n.y + r + 17}" text-anchor="middle" font-size="13.5" fill="${isAvail ? '#ffe9b0' : '#9db8c4'}">${meta.label}</text>
    </g>`;
  }).join('');
  const legend = Object.values(NODE_META).slice(0, 6)
    .map((m) => `<span><b style="color:${m.color}">${m.icon}</b> ${m.label}</span>`).join('');
  return `<section class="map-wrap">
    <div class="center-col" style="gap:4px">
      <h2 class="screen-title" style="font-size:29px">The Flooded Post Road</h2>
      <p class="screen-sub">Every road ends at the Postmaster, twice drowned. Glowing rooms are one row away —
      elites pay in relics, shops sell certainty, shrines ask stranger prices. Choose the road you can afford.</p>
    </div>
    <svg class="map-svg" viewBox="0 0 1010 720" role="img" aria-label="Map of branching rooms ending at the boss">
      ${edges.join('')}${nodes}
    </svg>
    <div class="legend">${legend}<span><b style="color:#ff7a45">♛</b> Boss — floor 9</span></div>
  </section>`;
}
export function rewardHtml(G) {
  const r = G.reward;
  const cards = r.cards.map((card) => `<div class="shop-item">
      ${cardHtml(card, { action: 'reward-card' })}
    </div>`).join('');
  return `<section class="panel center-col">
    <h2 class="screen-title">${esc(r.title)}</h2>
    <p class="screen-sub">${esc(r.text)}</p>
    <div class="row">
      <span class="stat gold">◉ +${r.gold} gold</span>
      ${r.relic ? `<span class="stat">Relic: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</span>` : ''}
      ${r.potion ? `<span class="stat">Potion: <b>${esc(r.potion.name)}</b></span>` : ''}
      ${r.healed ? `<span class="stat">♥ healed ${r.healed}</span>` : ''}
    </div>
    <p class="screen-sub"><b style="color:#ffe9b0">Add one card to your deck</b> — or skip, and keep the deck lean.
    A lean deck draws its best letters more often.</p>
    <div class="choice-grid">${cards}</div>
    <button type="button" class="btn big" data-action="skip-reward">Skip — row on</button>
  </section>`;
}
export function shopHtml(G) {
  const s = G.shop;
  const items = s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.card, { small: true })}
      <button type="button" class="btn" data-action="buy-card" data-index="${i}" ${item.sold || G.run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : `Buy · ◉ ${item.price}`}</button></div>`).join('');
  return `<section class="panel center-col">
    <h2 class="screen-title">The Toll-Keeper's Stall</h2>
    <p class="screen-sub">“Everything washed up, everything priced. The river sets the prices, love, I just write them down.”
    You carry <b style="color:#f5c542">◉ ${G.run.gold} gold</b>.</p>
    <div class="choice-grid">${items}</div>
    <div class="row">
      <button type="button" class="btn" data-action="buy-relic" ${s.relicSold || G.run.gold < s.relicPrice ? 'disabled' : ''}>
        ${s.relicSold ? 'Relic sold' : `${s.relic.icon} ${esc(s.relic.name)} — ${esc(s.relic.text)} · ◉ ${s.relicPrice}`}</button>
      <button type="button" class="btn" data-action="buy-potion" ${s.potionSold || G.run.gold < 40 || G.run.potions.length >= 3 ? 'disabled' : ''}>
        ${s.potionSold ? 'Potion sold' : `${s.potion.icon} ${esc(s.potion.name)} — ${esc(s.potion.text)} · ◉ 40`}</button>
      <button type="button" class="btn" data-action="remove-card" ${s.removed || G.run.gold < 75 ? 'disabled' : ''}>
        ${s.removed ? 'Removal used' : '✂ Remove a card from your deck · ◉ 75'}</button>
    </div>
    <button type="button" class="btn primary big" data-action="leave">Leave the stall ⏵</button>
  </section>`;
}
export function eventHtml(G) {
  const e = G.event;
  return `<section class="panel center-col">
    <h2 class="screen-title">${esc(e.title)}</h2>
    <div class="event-art">${eventArt(e.art)}</div>
    <p class="event-text">${e.text}</p>
    <div class="row">${e.choices.map((ch, i) =>
      `<button type="button" class="btn big" data-action="event-choice" data-index="${i}">${esc(ch.label)}</button>`).join('')}
    </div>
  </section>`;
}
export function restHtml(G) {
  return `<section class="panel center-col">
    <h2 class="screen-title">A Dry Rooftop</h2>
    <div class="event-art">${eventArt('shrine')}</div>
    <p class="event-text">Tiles, a chimney, and — miracle of miracles — <i>dry socks</i> on a line.
    Mira can sleep, or she can sharpen one letter until it cuts.</p>
    <div class="row">
      <button type="button" class="btn primary big" data-action="rest-heal">☾ Sleep — heal ${Math.round(G.run.maxHp * 0.3)} HP</button>
      <button type="button" class="btn big" data-action="rest-upgrade">✒ Upgrade a card</button>
    </div>
  </section>`;
}
export function pickCardHtml(G) {
  const cards = G.pickList.map((card) =>
    cardHtml(card, { action: 'pick-card', small: true })).join('');
  return `<section class="panel center-col">
    <h2 class="screen-title">${esc(G.pickTitle)}</h2>
    <p class="screen-sub">${esc(G.pickText)}</p>
    <div class="deck-grid">${cards}</div>
    <button type="button" class="btn" data-action="pick-cancel">Never mind</button>
  </section>`;
}
export function endHtml(G) {
  const run = G.run;
  const won = G.screen === 'victory';
  return `<section class="panel center-col">
    <h2 class="screen-title">${won ? '☀ Dawn, Delivered' : 'The River Keeps the Post'}</h2>
    <div class="event-art">${eventArt(won ? 'shrine' : 'whale')}</div>
    <p class="event-text">${won
      ? `The Postmaster reads the 41st letter twice, then — for the first time in a century — laughs.
         <i>“To Mira, from Mira: row home.”</i> The water, embarrassed, begins to go down.`
      : `The lantern goes first. Then the letters, one by one, like a sentence being unwritten.
         Somewhere below, a clerk stamps Mira's file: <i>RETURN TO SENDER</i>.`}</p>
    <div class="row">
      <span class="stat">Floor reached <b>${run.floor}/9</b></span>
      <span class="stat">Deck <b>${run.deck.length} cards</b></span>
      <span class="stat">Relics <b>${run.relics.length}</b></span>
      <span class="stat gold">◉ <b>${run.gold}</b></span>
      <span class="stat">Seed <b>${run.seed}</b></span>
    </div>
    <button type="button" class="btn primary big" data-action="new-run">⛵ Row again — new run</button>
  </section>`;
}
export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) => a.name.localeCompare(b.name));
  return `<div class="sheet">
    <h2>✉ Mira's Deck (${run.deck.length} cards)</h2>
    <p class="sub">Ink marks, wax seals, current carries, lantern-fire burns. Cards that feed each other win runs;
    cards that merely look impressive feed the river.</p>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c, { small: true })).join('')}</div>
    <p style="text-align:center;margin-top:16px"><button type="button" class="btn primary" data-action="close-overlay">Close <kbd>Esc</kbd></button></p>
  </div>`;
}
export function helpOverlayHtml() {
  return `<div class="sheet">
    <h2>How to row</h2>
    <p class="sub">A roguelike deckbuilder: fight up a branching flooded road, build a deck from what the river gives you,
    and deliver the last letter to the Postmaster on floor 9. Death ends the run; the seed decides the road.</p>
    <div class="help-cols">
      <div>
        <h3>Combat</h3>
        <p>Each turn: <b>3 Energy</b>, draw 5. Click a card (or press 1–9); attack cards then ask you to click a glowing enemy.
        <b>E</b> ends the turn. Block absorbs damage and fades at your next turn.</p>
        <h3>Read the intent</h3>
        <p>The pill above each enemy is exactly what it will do next — damage included. Block the big hit,
        race the buff, burn the one about to curse your deck.</p>
        <h3>The four suits</h3>
        <p><b>🔥 Kindled</b> burns before the enemy acts. <b>💧 Soaked</b> makes your next hits splash +2.
        <b>⬢ Wax Seal</b> adds +1 to every hit. <b>✒ Ink</b> is saved-up postage for cards like Final Delivery.</p>
      </div>
      <div>
        <h3>The map</h3>
        <p>Glowing rooms are reachable. <b>★ Elites</b> pay relics, <b>◉ shops</b> sell certainty,
        <b>☾ rooftops</b> heal or upgrade, <b>? events</b> gamble. Skipping a card reward is often the strongest pick.</p>
        <h3>Deckbuilding</h3>
        <p>Remove starter cards at shops, upgrade your best letter at rooftops, and draft toward a plan:
        fire that ticks, seals that multiply small hits, or ink saved for one enormous delivery.</p>
        <h3>Keys</h3>
        <p>1–9 play cards · E end turn · D deck · M map · H help · Esc close.</p>
      </div>
    </div>
    <p style="text-align:center;margin-top:16px"><button type="button" class="btn primary" data-action="close-overlay">Close <kbd>Esc</kbd></button></p>
  </div>`;
}
