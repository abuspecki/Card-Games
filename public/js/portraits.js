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
  window.Portraits = P;
})();
