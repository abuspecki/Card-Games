/* =========================================================
   Portraits: drawn busts for the player icon ('pt:<name>' items).
   Each is an SVG in a 100 × 100 box, shown in a circle; the small
   moving parts (rays, glints, sparkles) are animated in owner.css.
   ========================================================= */
(function () {
  const skin = (id) => `<radialGradient id="${id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#F9DDC7"/><stop offset=".7" stop-color="#E5B593"/><stop offset="1" stop-color="#C98E6C"/></radialGradient>`;
  const gold = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6C4"/><stop offset=".45" stop-color="#F2C14E"/><stop offset="1" stop-color="#9A6A12"/></linearGradient>`;
  const P = {
    // The House King: a jewelled crown, white beard, ermine collar, a turning halo of rays
    king: `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptkS')}${gold('ptkG')}
        <radialGradient id="ptkBg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#7A1420"/><stop offset="1" stop-color="#2A0508"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#ptkBg)"/>
      <g class="pt-rays" opacity=".55">${Array.from({ length: 12 }, (_, i) => `<path d="M50 42 L${50 + 70 * Math.cos((i * 30 - 4) * Math.PI / 180)} ${42 + 70 * Math.sin((i * 30 - 4) * Math.PI / 180)} L${50 + 70 * Math.cos((i * 30 + 4) * Math.PI / 180)} ${42 + 70 * Math.sin((i * 30 + 4) * Math.PI / 180)} Z" fill="#F2C14E" opacity=".35"/>`).join('')}</g>
      <path d="M8 100 Q12 74 50 70 Q88 74 92 100 Z" fill="#B3192A"/>
      <path d="M18 100 Q22 80 50 78 Q78 80 82 100" fill="none" stroke="#7A0E1A" stroke-width="2"/>
      <path d="M14 86 Q30 70 50 74 Q70 70 86 86 Q70 80 50 84 Q30 80 14 86 Z" fill="#FBF8F0"/>
      ${[[24, 81], [36, 77], [50, 80], [64, 77], [76, 81]].map(([x, y]) => `<path d="M${x} ${y} l1.5 3 l-1.5 1.5 l-1.5 -1.5 z" fill="#1A1A1A"/>`).join('')}
      <ellipse cx="50" cy="48" rx="17" ry="20" fill="url(#ptkS)"/>
      <path d="M33 50 Q34 74 50 78 Q66 74 67 50 Q62 62 50 63 Q38 62 33 50 Z" fill="#F4F1EA"/>
      <path d="M40 56 Q50 52 60 56 Q55 60 50 58 Q45 60 40 56 Z" fill="#E9E5DC"/>
      <ellipse cx="43" cy="46" rx="2" ry="2.4" fill="#2A1A10"/><ellipse cx="57" cy="46" rx="2" ry="2.4" fill="#2A1A10"/>
      <path d="M38.5 41 Q43 38.5 47 40.5 M53 40.5 Q57 38.5 61.5 41" stroke="#E9E5DC" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M31 34 L33 18 L41 27 L50 13 L59 27 L67 18 L69 34 Z" fill="url(#ptkG)" stroke="#8A5E0E" stroke-width="1"/>
      <rect x="31" y="31" width="38" height="6" rx="1.5" fill="url(#ptkG)" stroke="#8A5E0E" stroke-width="1"/>
      <circle cx="50" cy="34" r="2.6" fill="#D6243A"/><circle cx="40" cy="34" r="2" fill="#2B6CE0"/><circle cx="60" cy="34" r="2" fill="#16A34A"/>
      <circle cx="33" cy="17" r="2.2" fill="#FFF3B0"/><circle cx="50" cy="12" r="2.6" fill="#FFF3B0"/><circle cx="67" cy="17" r="2.2" fill="#FFF3B0"/>
      <path class="pt-glint" d="M28 22 L74 22 L70 38 L32 38 Z" fill="url(#ptGlint)"/>
    </svg>`,

    // The Queen: a diamond tiara, pearls, an evening gown, twinkling stars
    queen: `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptqS')}${gold('ptqG')}
        <radialGradient id="ptqBg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#5B2A86"/><stop offset="1" stop-color="#1C0A2E"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#ptqBg)"/>
      ${[[16, 20], [84, 26], [12, 60], [88, 58], [24, 40]].map(([x, y], i) => `<path class="pt-star s${i}" d="M${x} ${y - 4} L${x + 1} ${y - 1} L${x + 4} ${y} L${x + 1} ${y + 1} L${x} ${y + 4} L${x - 1} ${y + 1} L${x - 4} ${y} L${x - 1} ${y - 1} Z" fill="#FFF3D6"/>`).join('')}
      <path d="M12 100 Q16 76 50 72 Q84 76 88 100 Z" fill="#7B2FB0"/>
      <path d="M30 100 Q34 82 50 84 Q66 82 70 100" fill="#5E1F8C"/>
      <path d="M30 26 Q22 46 28 66 Q36 74 50 74 Q64 74 72 66 Q78 46 70 26 Q60 12 50 14 Q40 12 30 26 Z" fill="#2B1810"/>
      <ellipse cx="50" cy="50" rx="15" ry="18.5" fill="url(#ptqS)"/>
      <path d="M35 44 Q36 28 50 26 Q64 28 65 44 Q58 34 50 34 Q42 34 35 44 Z" fill="#2B1810"/>
      <ellipse cx="44" cy="49" rx="1.9" ry="2.3" fill="#2A1A10"/><ellipse cx="56" cy="49" rx="1.9" ry="2.3" fill="#2A1A10"/>
      <path d="M41 46 Q44 44.5 46.5 46 M53.5 46 Q56 44.5 59 46" stroke="#2A1A10" stroke-width="1.2" fill="none"/>
      <path d="M45.5 60 Q50 62.5 54.5 60" stroke="#B0303F" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="41" cy="56" rx="3" ry="1.6" fill="#F49BA6" opacity=".45"/><ellipse cx="59" cy="56" rx="3" ry="1.6" fill="#F49BA6" opacity=".45"/>
      <path d="M36 32 L40 22 L45 29 L50 18 L55 29 L60 22 L64 32 Q50 28 36 32 Z" fill="url(#ptqG)" stroke="#8A5E0E" stroke-width=".8"/>
      <circle class="pt-gem" cx="50" cy="23" r="2.6" fill="#BEE9FF"/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${34 + i * 4}" cy="${75 + Math.sin(i / 8 * Math.PI) * 4}" r="1.9" fill="#FFFDF5" stroke="#D9D2C4" stroke-width=".5"/>`).join('')}
    </svg>`,

    // The Tycoon: top hat, monocle with a glint, a handlebar moustache, white tie
    tycoon: `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('pttS')}${gold('pttG')}
        <radialGradient id="pttBg" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#1F6B4C"/><stop offset="1" stop-color="#06241A"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#pttBg)"/>
      <path d="M10 100 Q14 76 50 72 Q86 76 90 100 Z" fill="#14161C"/>
      <path d="M42 74 L50 90 L58 74 Z" fill="#FBF8F0"/>
      <path d="M50 79 L42 75 Q41 79 42 83 Z M50 79 L58 75 Q59 79 58 83 Z" fill="#FBF8F0" stroke="#C9C2B4" stroke-width=".6"/>
      <path d="M62 84 Q72 90 76 100" stroke="url(#pttG)" stroke-width="1.8" fill="none"/>
      <ellipse cx="50" cy="52" rx="16" ry="19" fill="url(#pttS)"/>
      <ellipse cx="44" cy="51" rx="1.9" ry="2.3" fill="#2A1A10"/>
      <circle cx="57" cy="51" r="5.6" fill="rgba(200,230,255,.18)" stroke="url(#pttG)" stroke-width="1.8"/>
      <ellipse cx="57" cy="51" rx="1.9" ry="2.3" fill="#2A1A10"/>
      <path class="pt-glint2" d="M53 47 L56 46 L60 55 L57 56 Z" fill="#fff" opacity=".7"/>
      <path d="M62 54 Q70 64 66 80" stroke="url(#pttG)" stroke-width="1" fill="none"/>
      <path d="M36 61 Q42 57 50 60 Q58 57 64 61 Q66 65 68 62 Q66 67 60 64 Q55 62 50 63 Q45 62 40 64 Q34 67 32 62 Q34 65 36 61 Z" fill="#3B2414"/>
      <rect x="31" y="31" width="38" height="5" rx="1" fill="#0D0D10"/>
      <rect x="18" y="34" width="64" height="5" rx="2.5" fill="#0D0D10"/>
      <rect x="34" y="6" width="32" height="28" rx="2" fill="#16161A"/>
      <rect x="34" y="26" width="32" height="5" fill="url(#pttG)"/>
      <path d="M38 8 L40 30" stroke="rgba(255,255,255,.12)" stroke-width="3"/>
    </svg>`,

    // The Kingpin: slick hair, dark glasses with a moving reflection, a heavy gold chain, neon rim light
    kingpin: `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptpS')}${gold('ptpG')}
        <linearGradient id="ptpBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A0E4A"/><stop offset=".5" stop-color="#0B0B18"/><stop offset="1" stop-color="#062A3A"/></linearGradient>
        <linearGradient id="ptpGl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#111"/><stop offset=".5" stop-color="#2C2C3A"/><stop offset="1" stop-color="#111"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#ptpBg)"/>
      <circle class="pt-neon" cx="50" cy="50" r="38" fill="none" stroke="#FF3FD8" stroke-width="2" opacity=".55"/>
      <path d="M8 100 Q12 74 50 70 Q88 74 92 100 Z" fill="#0E0E12"/>
      <path d="M38 72 L50 92 L62 72 Q56 76 50 76 Q44 76 38 72 Z" fill="#1C1C24"/>
      <path d="M40 74 Q50 86 60 74" stroke="url(#ptpG)" stroke-width="3.2" fill="none" stroke-dasharray="3 1.5"/>
      <circle cx="50" cy="84" r="4" fill="url(#ptpG)"/>
      <ellipse cx="50" cy="49" rx="16" ry="20" fill="url(#ptpS)"/>
      <path d="M34 44 Q32 22 50 21 Q70 21 67 44 Q64 30 54 29 Q44 28 38 34 Q35 38 34 44 Z" fill="#141018"/>
      <path d="M40 26 Q52 22 62 28" stroke="rgba(255,255,255,.25)" stroke-width="1.5" fill="none"/>
      <rect x="34" y="44" width="14" height="8" rx="3" fill="url(#ptpGl)"/><rect x="52" y="44" width="14" height="8" rx="3" fill="url(#ptpGl)"/>
      <path d="M48 47 L52 47" stroke="#333" stroke-width="1.5"/>
      <path class="pt-shine" d="M36 45 L40 45 L37 51 L35 51 Z M54 45 L58 45 L55 51 L53 51 Z" fill="#7FF3FF" opacity=".8"/>
      <path d="M45 61 Q50 63 56 60" stroke="#8A3B2E" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`,

    // The Phantom: a white mask, a high collar, glowing eyes under a full moon
    phantom: `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptfS')}
        <radialGradient id="ptfBg" cx=".7" cy=".25" r=".9"><stop offset="0" stop-color="#2E3A66"/><stop offset="1" stop-color="#070A18"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#ptfBg)"/>
      <circle cx="76" cy="22" r="10" fill="#F4F0DC" opacity=".9"/><circle cx="80" cy="19" r="10" fill="#1A2244" opacity=".9"/>
      <path d="M6 100 L18 66 Q34 76 50 74 Q66 76 82 66 L94 100 Z" fill="#0A0A10"/>
      <path d="M18 66 L30 54 L36 76 Z M82 66 L70 54 L64 76 Z" fill="#7A0E1A"/>
      <path d="M44 74 L50 96 L56 74 Z" fill="#E9E4D6"/>
      <ellipse cx="50" cy="50" rx="15" ry="19" fill="url(#ptfS)"/>
      <path d="M34 44 Q34 26 50 25 Q66 26 66 44 Q60 32 50 33 Q40 32 34 44 Z" fill="#0E0B10"/>
      <path d="M50 33 Q64 33 65 48 Q64 62 54 68 Q52 56 50 50 Z" fill="#FBF8F0" stroke="#CFC8B6" stroke-width=".8"/>
      <ellipse class="pt-eye" cx="57" cy="49" rx="2.2" ry="1.6" fill="#FF4B3A"/>
      <ellipse cx="43" cy="49" rx="1.9" ry="2.2" fill="#2A1A10"/>
      <path d="M42 61 Q46 63 50 61" stroke="#8A3B2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>`,
  };
  // one shared gradient for the crown's moving glint
  const defs = document.createElement('div');
  defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs.innerHTML = '<svg width="0" height="0"><defs><linearGradient id="ptGlint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>';
  (document.body || document.documentElement).appendChild(defs);
  // ----- extra portraits for the box -----
  P.captain = `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptcS')}${gold('ptcG')}
      <radialGradient id="ptcBg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#2F6FA8"/><stop offset="1" stop-color="#0C2440"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#ptcBg)"/>
    <path d="M10 100 Q14 76 50 72 Q86 76 90 100 Z" fill="#14254A"/>
    <path d="M40 73 L50 86 L60 73" fill="#FBF8F0"/><path d="M30 86 h10 M60 86 h10" stroke="url(#ptcG)" stroke-width="3"/>
    <ellipse cx="50" cy="52" rx="16" ry="19" fill="url(#ptcS)"/>
    <path d="M35 58 Q36 72 50 74 Q64 72 65 58 Q60 64 50 64 Q40 64 35 58 Z" fill="#E8E4DA"/>
    <ellipse cx="44" cy="51" rx="1.9" ry="2.2" fill="#2A1A10"/><ellipse cx="56" cy="51" rx="1.9" ry="2.2" fill="#2A1A10"/>
    <path d="M30 38 Q32 24 50 23 Q68 24 70 38 Z" fill="#FBF8F0"/><rect x="28" y="36" width="44" height="6" rx="3" fill="#0D0D10"/>
    <path d="M46 28 h8 l-2 5 h-4 z" fill="url(#ptcG)"/>
  </svg>`;
  P.gambler = `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptgS')}
      <radialGradient id="ptgBg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#A8642A"/><stop offset="1" stop-color="#3A1C08"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#ptgBg)"/>
    <path d="M10 100 Q14 76 50 72 Q86 76 90 100 Z" fill="#5A3A20"/>
    <path d="M40 74 L50 92 L60 74 Z" fill="#E9E0CC"/><path d="M47 76 h6 l-3 8 z" fill="#B3192A"/>
    <path d="M70 80 l8 -12 l6 3 l-8 12 z" fill="#FBF8F0" stroke="#999" stroke-width=".6"/><text x="76" y="80" font-size="7" font-weight="800" fill="#B3192A" transform="rotate(30 76 80)">A</text>
    <ellipse cx="50" cy="54" rx="15.5" ry="18.5" fill="url(#ptgS)"/>
    <path d="M38 64 Q50 70 62 64 Q58 72 50 72 Q42 72 38 64 Z" fill="#6B4024"/>
    <ellipse cx="44" cy="53" rx="1.8" ry="2.1" fill="#2A1A10"/><ellipse cx="56" cy="53" rx="1.8" ry="2.1" fill="#2A1A10"/>
    <path d="M12 40 Q30 44 50 42 Q70 44 88 40 Q80 48 50 47 Q20 48 12 40 Z" fill="#4A2A14"/>
    <path d="M32 42 Q32 20 50 18 Q68 20 68 42 Q60 38 50 38 Q40 38 32 42 Z" fill="#5E3A1C"/>
    <path d="M33 37 Q50 33 67 37" stroke="#2A160A" stroke-width="3" fill="none"/>
  </svg>`;
  P.detective = `<svg viewBox="0 0 100 100" class="ptsvg"><defs>${skin('ptdS')}
      <radialGradient id="ptdBg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#5A5E66"/><stop offset="1" stop-color="#1A1C20"/></radialGradient></defs>
    <rect width="100" height="100" fill="url(#ptdBg)"/>
    <path d="M8 100 Q12 74 50 70 Q88 74 92 100 Z" fill="#8A6A44"/>
    <path d="M30 76 L50 96 L44 74 Z M70 76 L50 96 L56 74 Z" fill="#6E5234"/>
    <ellipse cx="50" cy="53" rx="15.5" ry="18.5" fill="url(#ptdS)"/>
    <ellipse cx="44" cy="52" rx="1.8" ry="2.1" fill="#2A1A10"/><ellipse cx="56" cy="52" rx="1.8" ry="2.1" fill="#2A1A10"/>
    <path d="M44 63 Q50 65 56 63" stroke="#8A3B2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M16 40 Q50 32 84 40 Q76 45 50 44 Q24 45 16 40 Z" fill="#2A2A30"/>
    <path d="M32 41 Q32 22 50 20 Q68 22 68 41 Q60 36 50 36 Q40 36 32 41 Z" fill="#33333A"/>
    <path d="M44 22 Q50 28 56 22" stroke="#1A1A1E" stroke-width="2" fill="none"/><path d="M33 36 Q50 31 67 36" stroke="#8A1C24" stroke-width="3" fill="none"/>
  </svg>`;

  // ----- everyone's own portrait: drawn from the name, always the same for the same name -----
  const SKINS = [['#F9DDC7', '#E2B091'], ['#EFC7A2', '#C99268'], ['#C98E62', '#9C6640'], ['#8A5A38', '#5E3A22'], ['#F3D2B6', '#D9A884']];
  const HAIR = ['#1E1612', '#4A2E1C', '#8A5A2E', '#C9A04F', '#B8452A', '#9A9A9E', '#2A2440'];
  const SHIRT = ['#1E4632', '#2B4C8C', '#7A1F2C', '#4A2A6A', '#2A2A30', '#8A5A1C', '#1F6B6B'];
  const BG = [['#2F6B4C', '#0D2A1C'], ['#2C4F8F', '#0E1A36'], ['#7A3A2A', '#2A0E08'], ['#5A3A86', '#1C0E30'], ['#3E5A5E', '#121E20'], ['#8A6A2A', '#2E220A']];
  function hash(name) { let h = 2166136261; for (const ch of String(name || '?')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }
  const cache = new Map();
  function byName(name) {
    if (cache.has(name)) return cache.get(name);
    let h = hash(name);
    const take = (n) => { const v = h % n; h = (Math.floor(h / n) ^ Math.imul(h, 2654435761)) >>> 0; return v; };
    const [sk, skD] = SKINS[take(SKINS.length)], hair = HAIR[take(HAIR.length)], shirt = SHIRT[take(SHIRT.length)], [bg1, bg2] = BG[take(BG.length)];
    const style = take(4), beard = take(4) === 0, glasses = take(5) === 0;
    const id = 'dp' + hash(name).toString(36);
    const hairBack = style === 1 ? `<path d="M30 30 Q24 54 28 74 Q36 78 50 78 Q64 78 72 74 Q76 54 70 30 Q60 18 50 19 Q40 18 30 30 Z" fill="${hair}"/>` : '';
    const hairTop = style === 0 ? `<path d="M33 46 Q31 24 50 23 Q69 24 67 46 Q64 34 56 32 Q48 36 40 33 Q35 38 33 46 Z" fill="${hair}"/>`
      : style === 1 ? `<path d="M34 46 Q34 27 50 26 Q66 27 66 46 Q60 34 50 34 Q40 34 34 46 Z" fill="${hair}"/>`
        : style === 2 ? `<path d="M33 44 Q30 22 50 22 Q70 22 67 44 Q66 36 62 33 Q58 30 50 30 Q42 30 38 33 Q34 36 33 44 Z" fill="${hair}"/>${[36, 43, 50, 57, 64].map((x) => `<circle cx="${x}" cy="${26 + Math.abs(x - 50) / 4}" r="4.5" fill="${hair}"/>`).join('')}`
          : `<path d="M34 42 Q36 26 50 25 Q64 26 66 42 Q58 32 50 32 Q42 32 34 42 Z" fill="${hair}" opacity=".85"/>`;
    const svg = `<svg viewBox="0 0 100 100" class="ptsvg"><defs><radialGradient id="${id}b" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient>
        <radialGradient id="${id}s" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${sk}"/><stop offset="1" stop-color="${skD}"/></radialGradient></defs>
      <rect width="100" height="100" fill="url(#${id}b)"/>${hairBack}
      <path d="M12 100 Q16 76 50 72 Q84 76 88 100 Z" fill="${shirt}"/><path d="M42 73 L50 82 L58 73" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
      <rect x="44" y="64" width="12" height="11" rx="5" fill="${skD}"/>
      <ellipse cx="50" cy="50" rx="16" ry="19" fill="url(#${id}s)"/>
      ${beard ? `<path d="M35 54 Q36 70 50 72 Q64 70 65 54 Q60 63 50 63 Q40 63 35 54 Z" fill="${hair}"/>` : ''}
      <ellipse cx="44" cy="49" rx="1.9" ry="2.3" fill="#1E1410"/><ellipse cx="56" cy="49" rx="1.9" ry="2.3" fill="#1E1410"/>
      ${glasses ? '<circle cx="44" cy="49" r="5" fill="none" stroke="#1A1A1E" stroke-width="1.6"/><circle cx="56" cy="49" r="5" fill="none" stroke="#1A1A1E" stroke-width="1.6"/><path d="M49 49 h2" stroke="#1A1A1E" stroke-width="1.6"/>' : ''}
      <path d="M45 60 Q50 63 55 60" stroke="#7A3A2E" stroke-width="1.6" fill="none" stroke-linecap="round"/>${hairTop}
    </svg>`;
    cache.set(name, svg);
    return svg;
  }

  window.Portraits = P;
  window.PortraitFor = byName;
})();
