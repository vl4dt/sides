// Generates the SIDES art-bible reference/placeholder assets as flat-vector SVG.
// Run: node generate-refs.cjs   (writes into assets-demo/refs/)
const fs = require("fs");
const P = {
  ink: "#241E1B", ink2: "#171310", paper: "#F2E8D5", paperDim: "#E4D6BC",
  ember: "#C0293E", emberDark: "#8E1F30",
  tide: "#1F8A99", tideDark: "#155E6B",
  wood: "#C89B5A", steel: "#B9B2A8", smoke: "#8A817C",
};
const OUT = "assets-demo/refs/";
fs.mkdirSync(OUT, { recursive: true });

const wreath = (R, c1, c2) => {
  let s = "";
  for (let a = 290; a <= 610; a += 10) {
    const rad = (a * Math.PI) / 180;
    const x = (256 + R * Math.cos(rad)).toFixed(1);
    const y = (256 + R * Math.sin(rad)).toFixed(1);
    const f = (a / 10) % 2 === 0 ? c1 : c2;
    s += `  <ellipse cx="${x}" cy="${y}" rx="21" ry="9" fill="${f}" transform="rotate(${a} ${x} ${y})"/>\n`;
  }
  return s;
};
const badge = (ring) =>
  `  <circle cx="256" cy="256" r="238" fill="${P.ink}"/>\n` +
  `  <circle cx="256" cy="256" r="232" fill="none" stroke="${ring}" stroke-width="12"/>\n` +
  `  <circle cx="256" cy="256" r="218" fill="none" stroke="${P.paper}" stroke-width="3" stroke-dasharray="2 10"/>\n`;
const svgDoc = (title, body, vb = "0 0 512 512") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${vb.split(" ")[2]}" height="${vb.split(" ")[3]}">\n<title>${title}</title>\n${body}</svg>\n`;

// ---------- camp sigils (512x512) ----------
const emberBody =
  badge(P.ember) + wreath(196, P.ember, P.emberDark) +
  `  <g transform="rotate(-38 256 300)">
    <rect x="248" y="170" width="16" height="180" rx="8" fill="${P.wood}"/>
    <ellipse cx="256" cy="366" rx="30" ry="40" fill="${P.wood}"/>
  </g>
  <rect x="196" y="238" width="118" height="140" rx="16" fill="${P.paper}"/>
  <path d="M314 268 h26 a34 34 0 0 1 0 68 h-26" fill="none" stroke="${P.paper}" stroke-width="16"/>
  <rect x="196" y="238" width="118" height="14" rx="7" fill="${P.paperDim}"/>
  <circle cx="216" cy="236" r="16" fill="#FFF8EE"/>
  <circle cx="244" cy="228" r="20" fill="#FFF8EE"/>
  <circle cx="276" cy="230" r="18" fill="#FFF8EE"/>
  <circle cx="302" cy="238" r="14" fill="#FFF8EE"/>
  <polyline points="238,250 252,284 240,310 262,340 252,372" fill="none" stroke="${P.ember}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>\n`;

const tideBody =
  badge(P.tide) + wreath(196, P.tide, P.tideDark) +
  `  <path d="M140 336 q29 -20 58 0 t58 0 t58 0 t58 0" fill="none" stroke="${P.tide}" stroke-width="14" stroke-linecap="round"/>
  <path d="M156 368 q29 -20 58 0 t58 0 t58 0 t42 0" fill="none" stroke="${P.tideDark}" stroke-width="14" stroke-linecap="round"/>
  <polygon points="292,150 232,286 266,286 236,384 322,254 284,254 322,150" fill="${P.paper}" stroke="${P.ink2}" stroke-width="6" stroke-linejoin="round"/>\n`;

fs.writeFileSync(OUT + "camp-ember.svg", svgDoc("SIDES camp sigil - Ember", emberBody));
fs.writeFileSync(OUT + "camp-tide.svg", svgDoc("SIDES camp sigil - Tide", tideBody));

// ---------- wildling mascot (512x512) ----------
const wildling =
  `  <ellipse cx="256" cy="430" rx="96" ry="26" fill="${P.ink2}"/>
  <path d="M256 120 q-8 -44 24 -58" fill="none" stroke="${P.wood}" stroke-width="12" stroke-linecap="round"/>
  <circle cx="284" cy="56" r="16" fill="${P.wood}"/>
  <ellipse cx="140" cy="316" rx="34" ry="52" fill="${P.smoke}" transform="rotate(18 140 316)"/>
  <ellipse cx="372" cy="316" rx="34" ry="52" fill="${P.smoke}" transform="rotate(-18 372 316)"/>
  <ellipse cx="256" cy="300" rx="122" ry="112" fill="${P.smoke}"/>
  <ellipse cx="256" cy="336" rx="72" ry="62" fill="${P.paperDim}"/>
  <circle cx="228" cy="262" r="36" fill="${P.paper}"/>
  <circle cx="238" cy="268" r="15" fill="${P.ink}"/>
  <circle cx="302" cy="256" r="24" fill="${P.paper}"/>
  <circle cx="308" cy="260" r="10" fill="${P.ink}"/>
  <path d="M232 330 q24 18 48 0" fill="none" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>\n`;
fs.writeFileSync(OUT + "wildling.svg", svgDoc("SIDES wildling mascot", wildling));

// ---------- type glyphs (128x128) ----------
const strikeGlyph =
  `  <polygon points="64,8 78,34 78,82 64,96 50,82 50,34" fill="${P.paper}"/>
  <rect x="34" y="82" width="60" height="12" rx="6" fill="${P.wood}"/>
  <rect x="58" y="94" width="12" height="24" rx="6" fill="${P.wood}"/>\n`;
const guardGlyph =
  `  <path d="M64 10 L106 26 V62 q0 34 -42 54 q-42 -20 -42 -54 V26 Z" fill="${P.paper}"/>
  <path d="M64 26 L92 37 V62 q0 24 -28 38 q-28 -14 -28 -38 V37 Z" fill="none" stroke="${P.ink}" stroke-width="7"/>\n`;
const trickGlyph =
  `  <rect x="22" y="26" width="84" height="66" rx="22" fill="${P.paper}"/>
  <ellipse cx="48" cy="54" rx="10" ry="7" fill="${P.ink}"/>
  <ellipse cx="80" cy="54" rx="10" ry="7" fill="${P.ink}"/>
  <path d="M46 72 q18 16 36 0" fill="none" stroke="${P.ink}" stroke-width="8" stroke-linecap="round"/>
  <path d="M30 26 q6 -14 18 -12 M98 26 q-6 -14 -18 -12" fill="none" stroke="${P.wood}" stroke-width="7" stroke-linecap="round"/>\n`;
fs.writeFileSync(OUT + "glyph-strike.svg", svgDoc("glyph STRIKE", strikeGlyph, "0 0 128 128"));
fs.writeFileSync(OUT + "glyph-guard.svg", svgDoc("glyph GUARD", guardGlyph, "0 0 128 128"));
fs.writeFileSync(OUT + "glyph-trick.svg", svgDoc("glyph TRICK", trickGlyph, "0 0 128 128"));

// ---------- card frame sample (320x448), ember camp, STRIKE ----------
const card =
  `  <rect x="6" y="6" width="308" height="436" rx="24" fill="${P.ink}" stroke="${P.ember}" stroke-width="8"/>
  <circle cx="160" cy="128" r="58" fill="${P.ink2}" stroke="${P.emberDark}" stroke-width="6"/>
  <g transform="translate(115 83) scale(0.7)">
    <polygon points="64,8 78,34 78,82 64,96 50,82 50,34" fill="${P.paper}"/>
    <rect x="34" y="82" width="60" height="12" rx="6" fill="${P.wood}"/>
    <rect x="58" y="94" width="12" height="24" rx="6" fill="${P.wood}"/>
  </g>
  <circle cx="62" cy="62" r="40" fill="${P.ember}" stroke="${P.paper}" stroke-width="6"/>
  <text x="62" y="78" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="44" fill="${P.paper}">7</text>
  <rect x="24" y="212" width="272" height="56" rx="12" fill="${P.emberDark}"/>
  <text x="160" y="248" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="26" letter-spacing="2" fill="${P.paper}">THORN CUDGEL</text>
  <text x="160" y="300" text-anchor="middle" font-family="system-ui, sans-serif" font-size="17" fill="${P.paperDim}">cheap shot,</text>
  <text x="160" y="322" text-anchor="middle" font-family="system-ui, sans-serif" font-size="17" fill="${P.paperDim}">honest swing</text>
  <text x="160" y="404" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="20" letter-spacing="6" fill="${P.ember}">STRIKE</text>\n`;
fs.writeFileSync(OUT + "card-strike-ember.svg", svgDoc("card frame sample - STRIKE / ember", card, "0 0 320 448"));

// ---------- war meter (1024x96) ----------
const meter =
  `  <rect x="8" y="16" width="1008" height="64" rx="32" fill="${P.ink2}" stroke="${P.steel}" stroke-width="4"/>
  <path d="M40 16 h584 v64 h-584 a32 32 0 0 1 0 -64 Z" fill="${P.ember}"/>
  <path d="M984 80 h-448 v-64 h448 a32 32 0 0 1 0 64 Z" fill="${P.tide}"/>
  <rect x="506" y="4" width="12" height="88" rx="6" fill="${P.paper}"/>
  <g stroke="${P.ink}" stroke-width="3" opacity="0.5">
    <line x1="160" y1="24" x2="160" y2="72"/><line x1="320" y1="24" x2="320" y2="72"/>
    <line x1="672" y1="24" x2="672" y2="72"/><line x1="832" y1="24" x2="832" y2="72"/>
  </g>\n`;
fs.writeFileSync(OUT + "war-meter.svg", svgDoc("war meter tug bar", meter, "0 0 1024 96"));

// ---------- hp + block icons (128x128) ----------
const hp =
  `  <path d="M64 110 C28 82 16 52 32 34 C44 22 60 26 64 40 C68 26 84 22 96 34 C112 52 100 82 64 110 Z" fill="${P.paper}" stroke="${P.ink2}" stroke-width="6"/>\n`;
fs.writeFileSync(OUT + "icon-hp.svg", svgDoc("icon hp", hp, "0 0 128 128"));
fs.writeFileSync(OUT + "icon-block.svg", svgDoc("icon block", guardGlyph, "0 0 128 128"));

// ---------- THE COUNT banner (750x250) ----------
const banner =
  `  <rect x="6" y="6" width="738" height="238" rx="20" fill="${P.ink2}" stroke="${P.ember}" stroke-width="8"/>
  <text x="375" y="140" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="900" font-size="64" letter-spacing="14" fill="${P.paper}">THE COUNT</text>
  <text x="375" y="196" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="22" letter-spacing="6" fill="${P.paperDim}">SIDES · DAILY POLL · DAILY WAR</text>\n`;
fs.writeFileSync(OUT + "banner-count.svg", svgDoc("THE COUNT banner", banner, "0 0 750 250"));

console.log("wrote:", fs.readdirSync(OUT).join(", "));