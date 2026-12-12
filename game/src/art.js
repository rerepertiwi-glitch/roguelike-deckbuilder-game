// All art is drawn by code: layered SVG silhouettes, one per toll-keeper,
// a lantern-lit ferry scene, and small card vignettes. No borrowed images.
const SKY = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0a1f33"/><stop offset=".62" stop-color="#0e2c42"/><stop offset="1" stop-color="#0d3a4a"/>
  </linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffe9b0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/>
  </radialGradient>
</defs>`;
export function titleScene() {
  return `<svg viewBox="0 0 1180 560" role="img" aria-label="Mira rows her ferry through a flooded street at dawn">
  ${SKY}<rect width="1180" height="560" fill="url(#sky)"/>
  <circle cx="1010" cy="86" r="40" fill="#f3e5c3" opacity=".9"/><circle cx="994" cy="76" r="36" fill="#0e2c42" opacity=".55"/>
  ${[70,190,330,850,980].map((x,i)=>`<g opacity="${.55+i*.08}"><rect x="${x}" y="${150+(i%3)*36}" width="96" height="300" fill="#081826"/>
    ${[0,1,2,3].map(r=>[0,1].map(c=>`<rect x="${x+14+c*42}" y="${176+(i%3)*36+r*58}" width="24" height="32" fill="${(r+c+i)%3?'#12293d':'#ffb347'}" opacity="${(r+c+i)%3?.8:.92}"/>`).join('')).join('')}</g>`).join('')}
  <rect y="430" width="1180" height="130" fill="#0a2e40"/>
  ${Array.from({length:26},(_,i)=>`<path d="M${(i*47)%1180} ${448+(i*29)%96} q26 -7 52 0" stroke="#bfe3e2" stroke-width="2.4" fill="none" opacity="${.16+(i%4)*.09}"/>`).join('')}
  <ellipse cx="590" cy="392" rx="300" ry="120" fill="url(#glow)"/>
  <g>
    <path d="M398 452 L782 452 L724 502 L462 502 Z" fill="#3a2413"/>
    <path d="M398 452 L782 452 L766 468 L414 468 Z" fill="#5b3a1c"/>
    <rect x="700" y="382" width="58" height="72" rx="7" fill="#2a1d08"/>
    ${[0,1,2].map(i=>`<rect x="${706+i*4}" y="${366-i*13}" width="46" height="15" rx="3" fill="#f3e5c3" transform="rotate(${-7+i*6} 729 374)"/>`).join('')}
    <path d="M520 452 L556 356 L592 452 Z" fill="#17384a"/>
    <circle cx="556" cy="336" r="27" fill="#e8b48c"/>
    <path d="M526 330 Q556 292 588 330 L596 344 Q556 326 518 344 Z" fill="#7c2d12"/>
    <path d="M580 386 L668 336" stroke="#e8b48c" stroke-width="13" stroke-linecap="round"/>
    <path d="M668 336 L668 300" stroke="#5b3a1c" stroke-width="5"/>
    <circle cx="668" cy="318" r="52" fill="url(#glow)"/>
    <rect x="650" y="296" width="36" height="46" rx="9" fill="#ffb347" stroke="#7c4a03" stroke-width="3"/>
    <circle cx="668" cy="319" r="11" fill="#fff3c4"/>
    <path d="M532 398 L436 486" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/>
    <path d="M436 486 L408 516 L446 510 Z" fill="#8a5a2b"/>
  </g>
  ${Array.from({length:70},(_,i)=>`<line x1="${(i*83)%1180}" y1="${(i*61)%430}" x2="${(i*83)%1180-9}" y2="${(i*61)%430+26}" stroke="#bfe3e2" stroke-width="1.6" opacity=".28"/>`).join('')}
  </svg>`;
}
export function miraPortrait() {
  return `<svg viewBox="0 0 240 210" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mira in her ferry with the lantern">
  ${SKY}<rect width="240" height="210" fill="url(#sky)"/>
  <rect y="158" width="240" height="52" fill="#0a2e40"/>
  ${[18,66,128,186].map(x=>`<path d="M${x} 178 q16 -5 32 0" stroke="#bfe3e2" stroke-width="2" fill="none" opacity=".5"/>`).join('')}
  <ellipse cx="168" cy="92" rx="86" ry="72" fill="url(#glow)"/>
  <path d="M28 164 L214 164 L186 192 L56 192 Z" fill="#3a2413"/>
  <path d="M86 164 L108 96 L132 164 Z" fill="#17384a"/>
  <circle cx="109" cy="80" r="21" fill="#e8b48c"/>
  <path d="M86 74 Q109 44 133 74 L139 85 Q109 71 80 85 Z" fill="#7c2d12"/>
  <path d="M124 116 L168 92" stroke="#e8b48c" stroke-width="10" stroke-linecap="round"/>
  <rect x="154" y="66" width="28" height="38" rx="7" fill="#ffb347" stroke="#7c4a03" stroke-width="2.5"/>
  <circle cx="168" cy="85" r="8" fill="#fff3c4"/>
  <rect x="176" y="128" width="34" height="38" rx="4" fill="#2a1d08"/>
  ${[0,1].map(i=>`<rect x="${179+i*3}" y="${118-i*9}" width="28" height="10" rx="2" fill="#f3e5c3" transform="rotate(${-6+i*8} 193 124)"/>`).join('')}
  <path d="M96 124 L44 178" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
  </svg>`;
}
const BODIES = {
  gull: (h)=>`<ellipse cx="100" cy="118" rx="56" ry="42" fill="${h}"/><circle cx="142" cy="78" r="27" fill="${h}"/>
    <path d="M166 78 L204 90 L164 98 Z" fill="#ffb347"/><circle cx="150" cy="72" r="5" fill="#0b1622"/>
    <path d="M52 104 Q14 70 30 38 Q66 62 84 96 Z" fill="#c9d6de"/><path d="M84 150 l-4 30 M112 152 l2 28" stroke="#ffb347" stroke-width="5"/>
    <circle cx="196" cy="104" r="11" fill="#f5c542" stroke="#b45309" stroke-width="3"/><text x="196" y="110" text-anchor="middle" font-size="13" fill="#7c4a03">¢</text>`,
  clerk: (h)=>`<path d="M58 196 L70 104 L130 104 L142 196 Z" fill="#243b4d"/><circle cx="100" cy="72" r="31" fill="${h}"/>
    <rect x="66" y="34" width="68" height="13" rx="5" fill="#101c28"/><rect x="80" y="8" width="40" height="30" rx="4" fill="#101c28"/>
    <circle cx="88" cy="70" r="4.5" fill="#0b1622"/><circle cx="113" cy="70" r="4.5" fill="#0b1622"/>
    <path d="M86 92 Q100 86 114 92" stroke="#0b1622" stroke-width="3.4" fill="none"/>
    <rect x="126" y="118" width="52" height="38" rx="4" fill="#f3e5c3" transform="rotate(8 152 137)"/>
    <text x="152" y="143" text-anchor="middle" font-size="11" font-weight="bold" fill="#b91c1c" transform="rotate(8 152 137)">REJECTED</text>
    <path d="M70 124 L34 160 M130 124 L150 112" stroke="#243b4d" stroke-width="15" stroke-linecap="round"/>`,
  widow: (h)=>`<path d="M100 30 Q150 84 146 196 L54 196 Q50 84 100 30 Z" fill="#2b2118"/>
    <circle cx="100" cy="76" r="27" fill="${h}"/><path d="M72 66 Q100 30 128 66 Q100 52 72 66Z" fill="#171008"/>
    <circle cx="90" cy="76" r="4" fill="#3b1d02"/><circle cx="111" cy="76" r="4" fill="#3b1d02"/>
    <path d="M90 94 Q100 99 111 94" stroke="#7c2d12" stroke-width="3" fill="none"/>
    ${[64,88,116,138].map((x,i)=>`<path d="M${x} ${118+i*8} q4 26 -2 ${44+i*6}" stroke="#f0c987" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}
    <circle cx="100" cy="128" r="13" fill="#b91c1c"/><text x="100" y="134" text-anchor="middle" font-size="14" fill="#f3e5c3">M</text>`,
  squid: (h)=>`<path d="M52 108 Q52 34 100 30 Q148 34 148 108 Q124 92 100 108 Q76 92 52 108Z" fill="${h}"/>
    <circle cx="82" cy="76" r="7" fill="#fff"/><circle cx="118" cy="76" r="7" fill="#fff"/>
    <circle cx="82" cy="77" r="3.4" fill="#0b1622"/><circle cx="118" cy="77" r="3.4" fill="#0b1622"/>
    ${[56,78,100,122,144].map((x,i)=>`<path d="M${x} 104 q${i%2?16:-16} 34 ${i%2?4:-4} 66 q-14 16 -26 4" stroke="${h}" stroke-width="13" fill="none" stroke-linecap="round"/>`).join('')}
    <rect x="146" y="120" width="34" height="12" rx="3" fill="#5b3a1c"/><rect x="156" y="102" width="13" height="20" fill="#3a2413"/>`,
  buoy: (h)=>`<path d="M62 196 L78 96 L122 96 L138 196 Z" fill="${h}"/><path d="M70 150 L130 150 L135 176 L65 176Z" fill="#f3e5c3"/>
    <rect x="94" y="58" width="12" height="40" fill="#5b3a1c"/><circle cx="100" cy="48" r="17" fill="#f5c542" stroke="#b45309" stroke-width="3"/>
    <path d="M88 62 Q100 74 112 62" stroke="#7c4a03" stroke-width="4" fill="none"/>
    <circle cx="88" cy="118" r="5" fill="#fff"/><circle cx="112" cy="118" r="5" fill="#fff"/>
    <circle cx="88" cy="119" r="2.6" fill="#0b1622"/><circle cx="112" cy="119" r="2.6" fill="#0b1622"/>
    <path d="M84 138 Q100 130 116 138" stroke="#3b1d02" stroke-width="3.4" fill="none"/>`,
  crab: (h)=>`<rect x="52" y="84" width="96" height="76" rx="8" fill="#a9743f"/><path d="M52 106 L148 106 M100 84 L100 160" stroke="#7c4a03" stroke-width="4"/>
    <ellipse cx="100" cy="128" rx="42" ry="27" fill="${h}"/>
    <path d="M66 112 Q30 92 26 58 Q58 58 70 88Z" fill="${h}"/><path d="M134 112 Q170 92 174 58 Q142 58 130 88Z" fill="${h}"/>
    <path d="M86 104 L80 78 M114 104 L120 78" stroke="${h}" stroke-width="6"/><circle cx="79" cy="74" r="8" fill="#fff"/><circle cx="121" cy="74" r="8" fill="#fff"/>
    <circle cx="79" cy="75" r="3.6" fill="#0b1622"/><circle cx="121" cy="75" r="3.6" fill="#0b1622"/>
    ${[0,1,2].map(i=>`<path d="M60 ${140+i*12} L26 ${154+i*14} M140 ${140+i*12} L174 ${154+i*14}" stroke="${h}" stroke-width="7" stroke-linecap="round"/>`).join('')}`,
  conductor: (h)=>`<path d="M62 196 L76 108 L124 108 L138 196Z" fill="#1c2f3d"/><circle cx="100" cy="74" r="29" fill="${h}"/>
    <path d="M70 60 Q100 26 130 60 L130 48 Q100 22 70 48Z" fill="#dbeafe" opacity=".75"/>
    <circle cx="89" cy="74" r="4" fill="#0b1622"/><circle cx="112" cy="74" r="4" fill="#0b1622"/>
    <path d="M124 118 L172 66" stroke="${h}" stroke-width="11" stroke-linecap="round"/>
    <path d="M172 66 L188 34" stroke="#f3e5c3" stroke-width="4" stroke-linecap="round"/>
    <path d="M76 118 L36 142" stroke="#1c2f3d" stroke-width="14" stroke-linecap="round"/>
    ${[0,1,2].map(i=>`<path d="M${22+i*10} ${176+i*8} q40 -14 78 0 q38 13 78 0" stroke="#bfe3e2" stroke-width="5" fill="none" opacity="${.55-i*.13}"/>`).join('')}`,
  captain: (h)=>`<path d="M54 196 L66 104 L134 104 L146 196Z" fill="#33240d"/><circle cx="100" cy="70" r="31" fill="#e8b48c"/>
    <path d="M62 52 Q100 22 138 52 L146 40 Q100 8 54 40Z" fill="#101c28"/><rect x="84" y="30" width="32" height="14" rx="4" fill="${h}"/>
    <path d="M76 88 Q100 118 124 88 L118 122 Q100 132 82 122Z" fill="#d6d3cd"/>
    <circle cx="88" cy="68" r="4.4" fill="#0b1622"/><circle cx="113" cy="68" r="4.4" fill="#0b1622"/>
    <rect x="124" y="116" width="54" height="64" rx="5" fill="#5b3a1c" transform="rotate(6 151 148)"/>
    ${[0,1,2,3].map(i=>`<line x1="134" y1="${132+i*12}" x2="166" y2="${130+i*12}" stroke="#f3e5c3" stroke-width="3"/>`).join('')}
    ${[0,1,2].map(i=>`<circle cx="${78+i*22}" cy="128" r="7" fill="${h}"/>`).join('')}`,
  moth: (h)=>`<path d="M96 104 Q22 40 16 96 Q12 150 92 132Z" fill="${h}" opacity=".9"/>
    <path d="M104 104 Q178 40 184 96 Q188 150 108 132Z" fill="${h}" opacity=".9"/>
    <circle cx="52" cy="98" r="15" fill="#7c3aed" opacity=".55"/><circle cx="148" cy="98" r="15" fill="#7c3aed" opacity=".55"/>
    <ellipse cx="100" cy="126" rx="23" ry="52" fill="#4a3558"/><circle cx="100" cy="66" r="24" fill="#e9d5ff"/>
    <circle cx="91" cy="64" r="5" fill="#241f38"/><circle cx="110" cy="64" r="5" fill="#241f38"/>
    <path d="M88 48 Q66 18 44 22 M112 48 Q134 18 156 22" stroke="#e9d5ff" stroke-width="4" fill="none"/>`,
  postmaster: (h)=>`<path d="M46 200 L60 100 L140 100 L154 200Z" fill="#1a2432"/>
    <circle cx="100" cy="66" r="34" fill="#cfe0da"/>
    <rect x="58" y="26" width="84" height="14" rx="6" fill="#0b1622"/><rect x="76" y="-2" width="48" height="32" rx="5" fill="#0b1622"/>
    <circle cx="100" cy="14" r="9" fill="${h}"/><text x="100" y="19" text-anchor="middle" font-size="11" font-weight="bold" fill="#3b1d02">✉</text>
    <circle cx="86" cy="64" r="5" fill="#ffb347"/><circle cx="115" cy="64" r="5" fill="#ffb347"/>
    <path d="M82 88 Q100 80 118 88" stroke="#33505c" stroke-width="4" fill="none"/>
    <path d="M70 96 Q100 128 130 96 L124 140 Q100 152 76 140Z" fill="#9db8c4" opacity=".85"/>
    ${[0,1,2].map(i=>`<rect x="${66+i*24}" y="${146+(i%2)*10}" width="20" height="14" rx="2" fill="#f3e5c3" transform="rotate(${-9+i*8} ${76+i*24} 153)"/>`).join('')}
    <path d="M60 118 L18 152 M140 118 L178 84" stroke="#1a2432" stroke-width="16" stroke-linecap="round"/>
    <rect x="164" y="56" width="16" height="30" fill="#5b3a1c"/><rect x="152" y="82" width="40" height="13" rx="3" fill="#7c2d12"/>`,
};
export function enemyPortrait(enemy) {
  const body = (BODIES[enemy.art] || BODIES.clerk)(enemy.hue);
  return `<svg viewBox="0 0 200 205" role="img" aria-label="${enemy.name}">
    <ellipse cx="100" cy="192" rx="74" ry="10" fill="#000" opacity=".35"/>
    <circle cx="100" cy="104" r="88" fill="url(#glow)" opacity=".35"/>${body}</svg>`;
}
const CARD_ART = {
  oar:['#7dd3fc','M20 62 L104 14 M88 8 L112 22 L92 34Z'],
  wax:['#f0c987','M62 12 q22 30 0 44 q-22 -14 0 -44Z M34 66 h56'],
  lantern:['#ffb347','M46 18 h32 v44 h-32Z M62 30 a10 12 0 1 0 .1 0'],
  wave:['#2dd4bf','M8 34 q18 -16 36 0 q18 16 36 0 q18 -16 36 0 M8 56 q18 -16 36 0 q18 16 36 0 q18 -16 36 0'],
  ink:['#9b7ede','M62 10 q26 34 0 50 q-26 -16 0 -50Z'],
  seal:['#e5484d','M62 14 a24 24 0 1 0 .1 0 M50 38 l12 10 l12 -10'],
  bucket:['#7dd3fc','M34 22 h56 l-7 44 h-42Z M34 22 q28 -18 56 0'],
  hands:['#f3e5c3','M30 62 q10 -34 26 -34 q8 18 6 34 M94 62 q-10 -34 -26 -34 q-8 18 -6 34'],
  letters:['#f3e5c3','M18 22 h88 v40 h-88Z M18 24 l44 28 l44 -28'],
  flame:['#ff7a45','M62 8 q30 30 12 52 q-12 14 -26 2 q-16 -14 -2 -34 q4 10 10 12 q-6 -18 6 -32Z'],
  pole:['#a9743f','M30 70 L94 8 M84 8 h16 v16'],
  receipt:['#f3e5c3','M38 8 h48 v58 l-8 -7 l-8 7 l-8 -7 l-8 7 l-8 -7 l-8 7Z M48 24 h28 M48 36 h28'],
  bag:['#a9743f','M34 26 h56 l6 42 h-68Z M48 26 q14 -18 28 0'],
  smoke:['#9db8c4','M34 66 q-16 -18 2 -28 q-4 -20 18 -22 q22 -8 28 10 q20 4 12 22 q10 16 -12 18Z'],
  boat:['#bfe3e2','M14 52 L110 52 L88 70 L36 70Z M62 52 V18 l26 22Z'],
  tea:['#f0abfc','M30 30 h52 v24 q0 14 -16 14 h-20 q-16 0 -16 -14Z M82 36 q18 2 12 14 q-4 10 -14 8'],
  dawn:['#ffb347','M20 62 a42 42 0 0 1 84 0 M62 6 v14 M24 22 l10 10 M100 22 l-10 10'],
};
export function cardArt(kind) {
  const [color, path] = CARD_ART[kind] || CARD_ART.letters;
  return `<svg viewBox="0 0 124 78" aria-hidden="true">
    <rect width="124" height="78" fill="#10293e"/>
    <circle cx="62" cy="40" r="34" fill="url(#glow)" opacity=".5"/>
    <path d="${path}" stroke="${color}" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
export function eventArt(kind) {
  const scenes = {
    shrine: `<rect x="300" y="90" width="120" height="150" rx="10" fill="#243b4d"/><path d="M282 96 L360 34 L438 96Z" fill="#7c2d12"/>
      <rect x="332" y="140" width="56" height="72" rx="26" fill="#ffb347"/><circle cx="360" cy="176" r="15" fill="#fff3c4"/>`,
    whale: `<path d="M150 210 Q300 96 500 168 Q586 198 560 238 Q360 292 190 252 Q140 238 150 210Z" fill="#33586e"/>
      <circle cx="474" cy="196" r="8" fill="#eef6f2"/><path d="M190 238 q120 34 300 8" stroke="#bfe3e2" stroke-width="4" fill="none"/>
      <rect x="300" y="120" width="86" height="56" rx="5" fill="#f3e5c3" transform="rotate(-8 343 148)"/>`,
    door: `<rect x="306" y="52" width="108" height="218" rx="8" fill="#5b3a1c"/><rect x="322" y="70" width="76" height="84" fill="#3a2413"/>
      <rect x="322" y="168" width="76" height="84" fill="#3a2413"/><circle cx="392" cy="164" r="8" fill="#f5c542"/>
      <rect x="330" y="196" width="60" height="9" rx="4" fill="#0b1622"/>`,
  };
  return `<svg viewBox="0 0 720 320" role="img" aria-label="A strange sight on the flooded road">
    ${SKY}<rect width="720" height="320" fill="url(#sky)"/>
    ${[60,150,540,630].map((x,i)=>`<rect x="${x}" y="${70+i*22}" width="70" height="200" fill="#081826" opacity=".8"/>`).join('')}
    <rect y="262" width="720" height="58" fill="#0a2e40"/>
    ${[40,180,330,480,610].map(x=>`<path d="M${x} 288 q24 -7 48 0" stroke="#bfe3e2" stroke-width="2.4" fill="none" opacity=".5"/>`).join('')}
    <ellipse cx="360" cy="176" rx="240" ry="130" fill="url(#glow)" opacity=".8"/>
    ${scenes[kind] || scenes.shrine}</svg>`;
}
