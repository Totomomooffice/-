/* =========================================================
   Rhodes Island Preset Operators, Artwork & NPC Reaction Engine
   ========================================================= */

(function (global) {
  function svgToDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
  }

  /* ---- Bespoke Stylized Operator Avatars ---- */
  function makeAvatar({ bg1, bg2, accent, hair, ear, symbol, eyes = "#2D3135" }) {
    const earMarkup =
      ear === "bunny"
        ? `<path d="M26 30 L22 6 Q26 4 31 12 L34 26 Z" fill="${hair}"/><path d="M54 30 L58 6 Q54 4 49 12 L46 26 Z" fill="${hair}"/><path d="M27 26 L25 11 L30 16 Z" fill="${accent}" opacity="0.65"/><path d="M53 26 L55 11 L50 16 Z" fill="${accent}" opacity="0.65"/>`
        : ear === "wolf"
        ? `<polygon points="18,32 23,12 36,24" fill="${hair}"/><polygon points="62,32 57,12 44,24" fill="${hair}"/><polygon points="22,29 25,17 32,24" fill="${accent}" opacity="0.6"/><polygon points="58,29 55,17 48,24" fill="${accent}" opacity="0.6"/>`
        : ear === "cat"
        ? `<polygon points="19,32 21,14 35,24" fill="${hair}"/><polygon points="61,32 59,14 45,24" fill="${hair}"/><polygon points="22,29 23,19 31,24" fill="#F3A6B8" opacity="0.7"/><polygon points="58,29 57,19 49,24" fill="#F3A6B8" opacity="0.7"/>`
        : ear === "halo"
        ? `<ellipse cx="40" cy="12" rx="18" ry="4.5" fill="none" stroke="#FFE066" stroke-width="2.6"/><ellipse cx="40" cy="12" rx="18" ry="4.5" fill="none" stroke="#FFF9DB" stroke-width="1" opacity="0.8"/>`
        : ear === "hood"
        ? `<path d="M14 78 Q16 20 40 16 Q64 20 66 78 Z" fill="#1F262C"/><path d="M22 36 Q40 24 58 36 L54 58 Q40 66 26 58 Z" fill="#0F1418"/><rect x="27" y="42" width="26" height="5" rx="2.5" fill="${accent}" opacity="0.9"/>`
        : "";

    const faceMarkup =
      ear === "hood"
        ? `<circle cx="40" cy="68" r="3" fill="${accent}" opacity="0.6"/>`
        : `
          <circle cx="40" cy="45" r="20" fill="${hair}"/>
          <ellipse cx="40" cy="48" rx="15" ry="15.5" fill="#FFF4EC"/>
          <path d="M23 43 Q32 26 42 33 Q52 27 57 44 Q52 34 45 38 Q36 33 23 43 Z" fill="${hair}"/>
          <circle cx="34" cy="49" r="2.2" fill="${eyes}"/>
          <circle cx="46" cy="49" r="2.2" fill="${eyes}"/>
          <circle cx="34.8" cy="48.2" r="0.7" fill="#FFFFFF"/>
          <circle cx="46.8" cy="48.2" r="0.7" fill="#FFFFFF"/>
          <path d="M37.5 55 Q40 57.2 42.5 55" fill="none" stroke="#C98A82" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M24 78 Q40 63 56 78 Z" fill="${accent}"/>
        `;

    return svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${bg1}"/>
            <stop offset="100%" stop-color="${bg2}"/>
          </linearGradient>
        </defs>
        <rect width="80" height="80" rx="40" fill="url(#g)"/>
        <circle cx="64" cy="18" r="14" fill="#FFFFFF" opacity="0.16"/>
        ${earMarkup}
        ${faceMarkup}
        ${symbol ? `<text x="64" y="70" font-family="monospace" font-size="11" font-weight="700" fill="#FFFFFF" opacity="0.85">${symbol}</text>` : ""}
      </svg>
    `);
  }

  /* ---- Atmospheric Preset Post Artworks ---- */
  const ART = {
    deckSunset: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 460">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#27475E"/>
            <stop offset="46%" stop-color="#6FA8B5"/>
            <stop offset="76%" stop-color="#F6B98E"/>
            <stop offset="100%" stop-color="#FBE0C3"/>
          </linearGradient>
          <linearGradient id="deck" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#353E46"/>
            <stop offset="100%" stop-color="#56636E"/>
          </linearGradient>
        </defs>
        <rect width="640" height="460" fill="url(#sky)"/>
        <circle cx="465" cy="185" r="54" fill="#FFF3D6" opacity="0.88"/>
        <circle cx="465" cy="185" r="88" fill="#FFE6B8" opacity="0.22"/>
        <!-- Distant clouds -->
        <path d="M40 160 Q110 132 190 156 Q245 142 300 166 L40 166 Z" fill="#FFFFFF" opacity="0.34"/>
        <path d="M360 120 Q440 94 525 118 Q580 105 630 126 L360 126 Z" fill="#FFFFFF" opacity="0.26"/>
        <!-- Landship silhouette & antenna -->
        <polygon points="0,335 640,290 640,460 0,460" fill="url(#deck)"/>
        <line x1="0" y1="335" x2="640" y2="290" stroke="#22C7C9" stroke-width="3"/>
        <!-- Safety railing -->
        <line x1="0" y1="295" x2="640" y2="250" stroke="#DCE4EA" stroke-width="2" opacity="0.8"/>
        <line x1="0" y1="315" x2="640" y2="270" stroke="#DCE4EA" stroke-width="1.2" opacity="0.55"/>
        <g stroke="#DCE4EA" stroke-width="2.2" opacity="0.75">
          <line x1="80" y1="289" x2="80" y2="330"/>
          <line x1="190" y1="281" x2="190" y2="322"/>
          <line x1="310" y1="273" x2="310" y2="314"/>
          <line x1="430" y1="264" x2="430" y2="305"/>
          <line x1="550" y1="256" x2="550" y2="297"/>
        </g>
        <!-- Tower structure -->
        <polygon points="62,330 62,155 128,175 128,325" fill="#2A3239"/>
        <line x1="92" y1="164" x2="92" y2="82" stroke="#DCE4EA" stroke-width="2"/>
        <circle cx="92" cy="80" r="4" fill="#22C7C9"/>
        <!-- HUD watermark -->
        <text x="488" y="422" font-family="monospace" font-size="12" fill="#FFFFFF" opacity="0.55" letter-spacing="2">DECK // 07-B</text>
      </svg>
    `),

    cafeteriaPie: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 500">
        <defs>
          <linearGradient id="tbl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F7EFE4"/>
            <stop offset="100%" stop-color="#E5D6C3"/>
          </linearGradient>
        </defs>
        <rect width="640" height="500" fill="url(#tbl)"/>
        <!-- Subtle gingham cloth -->
        <rect x="0" y="0" width="640" height="145" fill="#22C7C9" opacity="0.16"/>
        <line x1="0" y1="145" x2="640" y2="145" stroke="#22C7C9" stroke-width="2" opacity="0.35"/>
        <!-- Ceramic plate -->
        <ellipse cx="320" cy="285" rx="185" ry="118" fill="#FFFFFF" stroke="#DCE3E8" stroke-width="4"/>
        <ellipse cx="320" cy="285" rx="148" ry="90" fill="none" stroke="#22C7C9" stroke-width="1.5" stroke-dasharray="6 5" opacity="0.5"/>
        <!-- Apple Pie Slice -->
        <polygon points="220,315 415,315 355,195" fill="#E8A252"/>
        <polygon points="220,315 415,315 415,338 220,338" fill="#C97B32"/>
        <path d="M235 305 Q290 235 355 198" stroke="#F8D29D" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M270 310 Q320 250 375 235" stroke="#F5C482" stroke-width="6" fill="none" stroke-linecap="round"/>
        <!-- Whipped cream & mint -->
        <circle cx="385" cy="260" r="22" fill="#FFFDF9"/>
        <circle cx="385" cy="245" r="14" fill="#FFFFFF"/>
        <ellipse cx="404" cy="240" rx="11" ry="6" transform="rotate(-28 404 240)" fill="#38B287"/>
        <!-- Iced coffee cup -->
        <circle cx="535" cy="145" r="56" fill="#FFFFFF" stroke="#D5DCE2" stroke-width="3"/>
        <circle cx="535" cy="145" r="44" fill="#6D4329"/>
        <circle cx="526" cy="138" r="16" fill="#F2DEC6" opacity="0.55"/>
        <text x="40" y="458" font-family="monospace" font-size="13" fill="#7D6E5D" letter-spacing="2">RHODES CAFETERIA · SPECIAL APPLE PIE</text>
      </svg>
    `),

    cafeteriaRamen: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 500">
        <rect width="640" height="500" fill="#ECE7DF"/>
        <circle cx="320" cy="260" r="168" fill="#2D3135"/>
        <circle cx="320" cy="260" r="150" fill="#E8A959"/>
        <!-- Noodles -->
        <g fill="none" stroke="#FBE5B5" stroke-width="6" stroke-linecap="round" opacity="0.88">
          <path d="M215 265 Q275 215 335 265 T425 265"/>
          <path d="M225 292 Q285 242 345 292 T420 288"/>
          <path d="M240 318 Q295 275 360 315"/>
        </g>
        <!-- Soft-boiled egg -->
        <ellipse cx="268" cy="215" rx="34" ry="26" fill="#FFFFFF"/>
        <circle cx="268" cy="215" r="15" fill="#F38B2B"/>
        <!-- Chashu & nori -->
        <circle cx="378" cy="218" r="36" fill="#B56542"/>
        <circle cx="378" cy="218" r="24" fill="#D58963"/>
        <rect x="330" y="130" width="54" height="56" rx="4" transform="rotate(14 330 130)" fill="#222B29"/>
        <!-- Green onions -->
        <circle cx="315" cy="260" r="7" fill="#46B87A"/>
        <circle cx="332" cy="248" r="6" fill="#46B87A"/>
        <circle cx="298" cy="274" r="6" fill="#46B87A"/>
        <!-- Steam -->
        <path d="M265 95 Q250 65 270 42" stroke="#FFFFFF" stroke-width="4" fill="none" opacity="0.7" stroke-linecap="round"/>
        <path d="M325 88 Q310 58 330 35" stroke="#FFFFFF" stroke-width="4" fill="none" opacity="0.7" stroke-linecap="round"/>
        <path d="M385 95 Q370 65 390 42" stroke="#FFFFFF" stroke-width="4" fill="none" opacity="0.7" stroke-linecap="round"/>
      </svg>
    `),

    dormCat: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 520">
        <defs>
          <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E7F4F5"/>
            <stop offset="100%" stop-color="#CFE0E4"/>
          </linearGradient>
        </defs>
        <rect width="640" height="520" fill="url(#sun)"/>
        <!-- Window sunbeam -->
        <polygon points="80,0 440,0 590,520 180,520" fill="#FFFBE8" opacity="0.55"/>
        <!-- Cushion -->
        <ellipse cx="325" cy="360" rx="195" ry="74" fill="#22C7C9" opacity="0.28"/>
        <ellipse cx="325" cy="348" rx="172" ry="62" fill="#FFFFFF"/>
        <!-- Sleeping Cat -->
        <ellipse cx="330" cy="312" rx="112" ry="68" fill="#3B424A"/>
        <circle cx="242" cy="296" r="54" fill="#3B424A"/>
        <polygon points="204,262 214,222 242,248" fill="#3B424A"/>
        <polygon points="256,246 284,222 288,262" fill="#3B424A"/>
        <polygon points="212,256 218,233 234,248" fill="#F2B8C6"/>
        <polygon points="262,248 278,233 280,256" fill="#F2B8C6"/>
        <!-- Closed sleepy eyes -->
        <path d="M218 298 Q228 306 238 298" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M250 298 Q260 306 270 298" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="244" cy="308" r="3.5" fill="#F2B8C6"/>
        <!-- Tail -->
        <path d="M435 322 Q488 310 470 356 Q442 385 385 362" stroke="#3B424A" stroke-width="22" fill="none" stroke-linecap="round"/>
        <!-- Floating Zzz -->
        <text x="305" y="195" font-family="monospace" font-size="24" font-weight="700" fill="#22C7C9" opacity="0.8">z</text>
        <text x="330" y="168" font-family="monospace" font-size="30" font-weight="700" fill="#22C7C9" opacity="0.6">Z</text>
        <text x="360" y="138" font-family="monospace" font-size="36" font-weight="700" fill="#22C7C9" opacity="0.4">Z</text>
      </svg>
    `),

    rainyWindow: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#192630"/>
            <stop offset="65%" stop-color="#284252"/>
            <stop offset="100%" stop-color="#1E353F"/>
          </linearGradient>
        </defs>
        <rect width="640" height="480" fill="url(#night)"/>
        <!-- Bokeh city lights -->
        <circle cx="140" cy="240" r="38" fill="#22C7C9" opacity="0.28"/>
        <circle cx="260" cy="295" r="24" fill="#FFD166" opacity="0.32"/>
        <circle cx="430" cy="220" r="46" fill="#2DD4BF" opacity="0.24"/>
        <circle cx="520" cy="310" r="30" fill="#FF8C69" opacity="0.28"/>
        <circle cx="340" cy="180" r="20" fill="#FFFFFF" opacity="0.22"/>
        <!-- Rain streaks -->
        <g stroke="#BCEEEF" stroke-width="1.5" opacity="0.42" stroke-linecap="round">
          <line x1="80" y1="40" x2="65" y2="130"/>
          <line x1="175" y1="80" x2="160" y2="185"/>
          <line x1="290" y1="25" x2="275" y2="120"/>
          <line x1="410" y1="70" x2="395" y2="175"/>
          <line x1="530" y1="45" x2="515" y2="140"/>
          <line x1="220" y1="240" x2="205" y2="345"/>
          <line x1="470" y1="230" x2="455" y2="335"/>
        </g>
        <!-- Window frame -->
        <rect x="0" y="0" width="640" height="480" fill="none" stroke="#11191F" stroke-width="26"/>
        <line x1="320" y1="0" x2="320" y2="480" stroke="#11191F" stroke-width="10"/>
        <text x="36" y="446" font-family="monospace" font-size="12" fill="#2DD4BF" opacity="0.8" letter-spacing="2">LUNGMEN // RAINY SHIFT 23:15</text>
      </svg>
    `),

    workshopDrone: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
        <rect width="640" height="420" fill="#E6ECEF"/>
        <!-- Blueprint grid -->
        <g stroke="#22C7C9" stroke-width="1" opacity="0.22">
          <line x1="0" y1="70" x2="640" y2="70"/><line x1="0" y1="140" x2="640" y2="140"/>
          <line x1="0" y1="210" x2="640" y2="210"/><line x1="0" y1="280" x2="640" y2="280"/>
          <line x1="0" y1="350" x2="640" y2="350"/>
          <line x1="80" y1="0" x2="80" y2="420"/><line x1="160" y1="0" x2="160" y2="420"/>
          <line x1="240" y1="0" x2="240" y2="420"/><line x1="320" y1="0" x2="320" y2="420"/>
          <line x1="400" y1="0" x2="400" y2="420"/><line x1="480" y1="0" x2="480" y2="420"/>
          <line x1="560" y1="0" x2="560" y2="420"/>
        </g>
        <!-- Drone chassis -->
        <rect x="210" y="135" width="220" height="140" rx="26" fill="#2D3135"/>
        <rect x="232" y="158" width="176" height="94" rx="16" fill="#3B4249"/>
        <circle cx="320" cy="205" r="34" fill="#182026" stroke="#22C7C9" stroke-width="4"/>
        <circle cx="320" cy="205" r="14" fill="#2DD4BF"/>
        <!-- Arms -->
        <line x1="210" y1="165" x2="135" y2="115" stroke="#2D3135" stroke-width="12" stroke-linecap="round"/>
        <line x1="430" y1="165" x2="505" y2="115" stroke="#2D3135" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="135" cy="110" rx="52" ry="11" fill="#22C7C9" opacity="0.5"/>
        <ellipse cx="505" cy="110" rx="52" ry="11" fill="#22C7C9" opacity="0.5"/>
        <text x="36" y="388" font-family="monospace" font-size="12" fill="#5A6670" letter-spacing="2">ENGINEERING DEPT · DRONE MK-IV</text>
      </svg>
    `),

    greenhouse: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 460">
        <defs>
          <linearGradient id="gh" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#DDF5F2"/>
            <stop offset="100%" stop-color="#B9E6DF"/>
          </linearGradient>
        </defs>
        <rect width="640" height="460" fill="url(#gh)"/>
        <!-- Glass dome lines -->
        <path d="M40 460 Q320 -40 600 460" fill="none" stroke="#FFFFFF" stroke-width="3" opacity="0.75"/>
        <path d="M160 460 Q320 40 480 460" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.55"/>
        <!-- Plants -->
        <rect x="110" y="310" width="90" height="90" rx="12" fill="#FFFFFF"/>
        <path d="M155 310 Q120 235 155 180 Q190 235 155 310 Z" fill="#2BA89C"/>
        <path d="M155 310 Q95 270 85 225 Q135 245 155 310 Z" fill="#46C7B5"/>

        <rect x="275" y="290" width="100" height="110" rx="12" fill="#FFFFFF"/>
        <path d="M325 290 Q285 195 325 130 Q365 195 325 290 Z" fill="#1F8A82"/>
        <path d="M325 290 Q385 235 405 185 Q350 215 325 290 Z" fill="#32B8A6"/>
        <circle cx="325" cy="148" r="10" fill="#FFE082"/>

        <rect x="445" y="320" width="84" height="80" rx="12" fill="#FFFFFF"/>
        <circle cx="487" cy="278" r="36" fill="#34B8A8"/>
        <circle cx="468" cy="252" r="24" fill="#52D1C2"/>
      </svg>
    `),

    midnightDesk: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 460">
        <defs>
          <linearGradient id="mdBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#17222B"/>
            <stop offset="62%" stop-color="#223745"/>
            <stop offset="100%" stop-color="#2E4A56"/>
          </linearGradient>
          <linearGradient id="screenGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#22C7C9"/>
            <stop offset="100%" stop-color="#8BF2EA"/>
          </linearGradient>
        </defs>
        <rect width="640" height="460" fill="url(#mdBg)"/>
        <!-- Window with starry sky -->
        <rect x="38" y="34" width="230" height="170" rx="10" fill="#101A22" stroke="#3C5462" stroke-width="4"/>
        <circle cx="92" cy="78" r="2.2" fill="#FFFFFF" opacity="0.9"/>
        <circle cx="145" cy="64" r="1.6" fill="#2DD4BF" opacity="0.85"/>
        <circle cx="218" cy="96" r="2.5" fill="#FFF2C6" opacity="0.85"/>
        <circle cx="182" cy="128" r="1.5" fill="#FFFFFF" opacity="0.7"/>
        <path d="M210 62 A18 18 0 1 1 196 86 A14 14 0 1 0 210 62 Z" fill="#FFEAA7" opacity="0.9"/>
        <!-- Desk surface -->
        <polygon points="0,305 640,285 640,460 0,460" fill="#323A42"/>
        <line x1="0" y1="305" x2="640" y2="285" stroke="#22C7C9" stroke-width="2" opacity="0.55"/>
        <!-- PRTS Terminal Monitor -->
        <rect x="240" y="112" width="256" height="162" rx="12" fill="#1B2228" stroke="#4F5E6A" stroke-width="4"/>
        <rect x="254" y="126" width="228" height="134" rx="6" fill="#0F1C22"/>
        <rect x="254" y="126" width="228" height="134" rx="6" fill="url(#screenGlow)" opacity="0.16"/>
        <!-- Wireframe lines on screen -->
        <g stroke="#22C7C9" stroke-width="1.2" opacity="0.6">
          <line x1="264" y1="215" x2="472" y2="215"/>
          <line x1="274" y1="236" x2="462" y2="236"/>
          <line x1="368" y1="196" x2="310" y2="256"/>
          <line x1="368" y1="196" x2="426" y2="256"/>
        </g>
        <text x="274" y="164" font-family="monospace" font-size="14" font-weight="700" fill="#2DD4BF">CHANNEL ONLINE :D</text>
        <text x="274" y="186" font-family="monospace" font-size="10" fill="#A7E8E8" letter-spacing="1.5">RHODES ISLAND // 23:40</text>
        <!-- Monitor stand -->
        <rect x="348" y="274" width="40" height="24" fill="#252C32"/>
        <rect x="318" y="294" width="100" height="9" rx="4" fill="#46525C"/>
        <!-- Warm mug with steam -->
        <rect x="524" y="256" width="46" height="44" rx="8" fill="#FFFFFF"/>
        <path d="M570 266 Q586 266 586 278 Q586 290 570 290" fill="none" stroke="#FFFFFF" stroke-width="5"/>
        <rect x="530" y="268" width="34" height="8" rx="4" fill="#22C7C9" opacity="0.75"/>
        <path d="M538 244 Q532 228 542 214" stroke="#FFFFFF" stroke-width="2.5" fill="none" opacity="0.55" stroke-linecap="round"/>
        <path d="M554 242 Q548 226 558 210" stroke="#FFFFFF" stroke-width="2.5" fill="none" opacity="0.45" stroke-linecap="round"/>
        <!-- Little cat silhouette peeking on desk -->
        <circle cx="140" cy="296" r="34" fill="#1F252B"/>
        <polygon points="114,274 118,244 138,266" fill="#1F252B"/>
        <polygon points="144,266 164,244 168,274" fill="#1F252B"/>
        <circle cx="128" cy="294" r="3.2" fill="#2DD4BF"/>
        <circle cx="152" cy="294" r="3.2" fill="#2DD4BF"/>
        <text x="38" y="428" font-family="monospace" font-size="11.5" fill="#9BB0BC" letter-spacing="2">PRTS TERMINAL // LATE NIGHT LOG</text>
      </svg>
    `)
  };

  /* ---- Cast of Rhodes Island Operators / NPCs ---- */
  const OPERATORS = {
    doctor: {
      id: "doctor",
      name: "博士",
      role: "指挥官",
      avatar: makeAvatar({ bg1: "#2A343D", bg2: "#151B20", accent: "#22C7C9", hair: "#1F262C", ear: "hood", symbol: "DR" })
    },
    amiya: {
      id: "amiya",
      name: "阿米娅",
      role: "罗德岛领袖",
      avatar: makeAvatar({ bg1: "#D8F3F5", bg2: "#8CDCE0", accent: "#22C7C9", hair: "#5B4A42", ear: "bunny", eyes: "#229AA0" })
    },
    exusiai: {
      id: "exusiai",
      name: "能天使",
      role: "企鹅物流",
      avatar: makeAvatar({ bg1: "#FFE8D6", bg2: "#F8B696", accent: "#E05A47", hair: "#D94336", ear: "halo", eyes: "#3C4650" })
    },
    texas: {
      id: "texas",
      name: "德克萨斯",
      role: "企鹅物流",
      avatar: makeAvatar({ bg1: "#DCE3EC", bg2: "#99A8BA", accent: "#3B4A5E", hair: "#2B303A", ear: "wolf", eyes: "#D9923B" })
    },
    closure: {
      id: "closure",
      name: "可露希尔",
      role: "工程部主管",
      avatar: makeAvatar({ bg1: "#E4E1F5", bg2: "#B3A7E3", accent: "#22C7C9", hair: "#2F2B3D", ear: "none", eyes: "#E05A6D" })
    },
    kaltsit: {
      id: "kaltsit",
      name: "凯尔希",
      role: "医疗部主管",
      avatar: makeAvatar({ bg1: "#E2F2EC", bg2: "#A5D6C7", accent: "#2F6F68", hair: "#DCE4DF", ear: "cat", eyes: "#2D8A7B" })
    },
    silverash: {
      id: "silverash",
      name: "银灰",
      role: "喀兰贸易",
      avatar: makeAvatar({ bg1: "#E5ECF2", bg2: "#AEBFD0", accent: "#4A5B6C", hair: "#E7ECF0", ear: "cat", eyes: "#64829C" })
    },
    rosmontis: {
      id: "rosmontis",
      name: "迷迭香",
      role: "精英干员",
      avatar: makeAvatar({ bg1: "#E1F4F7", bg2: "#A7DDE8", accent: "#32B5C7", hair: "#E8EFF2", ear: "cat", eyes: "#35B3C9" })
    },
    hakimi: {
      id: "hakimi",
      name: "哈基米",
      role: "频道终端协理",
      avatar: makeAvatar({ bg1: "#D4F7F7", bg2: "#22C7C9", accent: "#159FA4", hair: "#323A42", ear: "cat", eyes: "#22C7C9", symbol: ":D" })
    }
  };

  /* ---- Built-in Preset Posts (8 varied items) ---- */
  function createPresetPosts() {
    const now = Date.now();
    const min = 60 * 1000;
    const hr = 60 * min;

    return [
      {
        id: "post-hakimi-launch",
        type: "Pic.",
        author: { name: OPERATORS.hakimi.name, avatar: OPERATORS.hakimi.avatar },
        isMine: true,
        isPrivate: false,
        images: [ART.midnightDesk],
        caption: "深夜 23:40，罗德岛动态频道终于正式通电上线啦！！✨\n折腾了一整晚 3D 线框地形和毛玻璃终端，顺手给自己泡了杯热可可☕\n不管今天作战顺不顺利、有没有摸鱼成功，欢迎各位博士和干员随时来这里丢一张随手拍、记一句碎碎念，或者放一首雨夜循环的小曲子。\n对了，偷偷告诉你们——发完动态别急着关页面，说不定阿米娅和能天使几秒后就会跑来点赞留言哦 :D\n#罗德岛日常 #频道上线纪念 #深夜摸鱼",
        createdAt: now - 3 * min,
        likedByUser: true,
        likesCount: 16,
        likedByNames: ["博士", "阿米娅", "可露希尔", "能天使"],
        comments: [
          {
            id: "c-hakimi-1",
            authorName: OPERATORS.closure.name,
            authorAvatar: OPERATORS.closure.avatar,
            text: "哟，这界面质感很懂行嘛！3D 网格和毛玻璃弹窗都调得丝滑得很，工程部给五星好评 :D",
            createdAt: now - 2 * min
          },
          {
            id: "c-hakimi-2",
            authorName: OPERATORS.amiya.name,
            authorAvatar: OPERATORS.amiya.avatar,
            text: "哈基米辛苦啦！频道上线第一条动态必须前排合影✨ 这么晚了也要记得早点休息哦~",
            createdAt: now - 1 * min
          }
        ]
      },
      {
        id: "post-preset-1",
        type: "Pic.",
        author: { name: OPERATORS.amiya.name, avatar: OPERATORS.amiya.avatar },
        isMine: false,
        isPrivate: false,
        images: [ART.deckSunset],
        caption: "今天的任务全部顺利结束了！傍晚去 7 号甲板吹了会儿风，晚霞刚好把整片云层染成了橘粉色✨\n博士记得早点休息，明天还有新的日程要核对哦。\n#罗德岛日常 #甲板风景",
        createdAt: now - 35 * min,
        likedByUser: false,
        likesCount: 24,
        likedByNames: ["能天使", "迷迭香", "可露希尔"],
        comments: [
          {
            id: "c-p1-1",
            authorName: OPERATORS.rosmontis.name,
            authorAvatar: OPERATORS.rosmontis.avatar,
            text: "阿米娅拍得真好看……下次我也想一起去甲板看云。",
            createdAt: now - 22 * min
          },
          {
            id: "c-p1-2",
            authorName: OPERATORS.kaltsit.name,
            authorAvatar: OPERATORS.kaltsit.avatar,
            text: "甲板晚间风速偏高，注意添衣。博士的日程表我也已复核完毕。",
            createdAt: now - 14 * min
          }
        ]
      },
      {
        id: "post-preset-2",
        type: "Pic.",
        author: { name: OPERATORS.exusiai.name, avatar: OPERATORS.exusiai.avatar },
        isMine: false,
        isPrivate: false,
        images: [ART.cafeteriaPie, ART.cafeteriaRamen],
        caption: "食堂今天居然限量供应焦糖肉桂苹果派！！顺手还抢到了最后一碗炎国风味叉烧拉面🍰🍜\n德克萨斯快看，我帮你多留了一块！\n#食堂评测 #今日幸福感",
        createdAt: now - 2 * hr,
        likedByUser: true,
        likesCount: 39,
        likedByNames: ["德克萨斯", "阿米娅", "博士"],
        comments: [
          {
            id: "c-p2-1",
            authorName: OPERATORS.texas.name,
            authorAvatar: OPERATORS.texas.avatar,
            text: "谢了，送完这批货就回食堂。别把我的那份也顺手吃掉。",
            createdAt: now - 1.6 * hr
          }
        ]
      },
      {
        id: "post-preset-3",
        type: "Text.",
        author: { name: OPERATORS.closure.name, avatar: OPERATORS.closure.avatar },
        isMine: false,
        isPrivate: false,
        coverTitle: "罗德岛基建夜间维护通告",
        images: [],
        caption: "【工程部通知】今晚 23:30 - 00:15 将对 B2 层发电站与宿舍走廊照明进行例行固件升级。期间自动贩卖机支持刷卡但可能随机掉落双倍饮料（才不是 Bug，是可露希尔的惊喜福利啦 :D）\n采购中心同步上新一批限定家具，欢迎博士光临！\n#工程部公告 #基建日常",
        createdAt: now - 3.5 * hr,
        likedByUser: false,
        likesCount: 18,
        likedByNames: ["银灰", "阿米娅"],
        comments: [
          {
            id: "c-p3-1",
            authorName: OPERATORS.exusiai.name,
            authorAvatar: OPERATORS.exusiai.avatar,
            text: "双倍饮料？！我 23:29 就去贩卖机门口蹲点！",
            createdAt: now - 2.9 * hr
          }
        ]
      },
      {
        id: "post-preset-4",
        type: "Pic.",
        author: { name: OPERATORS.kaltsit.name, avatar: OPERATORS.kaltsit.avatar },
        isMine: false,
        isPrivate: false,
        images: [ART.dormCat],
        caption: "宿舍区阳光最充足的软垫已经被这位不知名的访客占领了三个小时。体征平稳，无需干预。\n#罗德岛日常 #摸鱼观察",
        createdAt: now - 5 * hr,
        likedByUser: false,
        likesCount: 52,
        likedByNames: ["阿米娅", "迷迭香", "德克萨斯", "能天使"],
        comments: [
          {
            id: "c-p4-1",
            authorName: OPERATORS.amiya.name,
            authorAvatar: OPERATORS.amiya.avatar,
            text: "哇，睡得好香呀！凯尔希医生难得发动态呢💙",
            createdAt: now - 4.2 * hr
          }
        ]
      },
      {
        id: "post-preset-5",
        type: "Music.",
        author: { name: OPERATORS.texas.name, avatar: OPERATORS.texas.avatar },
        isMine: false,
        isPrivate: false,
        trackTitle: "Midnight Rain over Lungmen (Lo-Fi)",
        trackArtist: "MSR // 塞壬唱片-夜间电台",
        images: [],
        caption: "夜班跑车回来的路上一直在下雨，电台正好播到这首。戴上耳机听两分钟，整个人都安静下来了☕🌧️\n#夜间歌单 #作战间隙",
        createdAt: now - 7 * hr,
        likedByUser: false,
        likesCount: 31,
        likedByNames: ["能天使", "银灰"],
        comments: [
          {
            id: "c-p5-1",
            authorName: OPERATORS.silverash.name,
            authorAvatar: OPERATORS.silverash.avatar,
            text: "旋律沉稳克制，很适合在雨夜批阅文件时聆听。",
            createdAt: now - 6 * hr
          }
        ]
      },
      {
        id: "post-preset-6",
        type: "Pic.",
        author: { name: OPERATORS.texas.name, avatar: OPERATORS.texas.avatar },
        isMine: false,
        isPrivate: false,
        images: [ART.rainyWindow],
        caption: "龙门外环又堵车了。顺手拍了一张车窗外的雨景，今天的巧克力棒已经消耗完毕。\n#作战间隙 #雨夜",
        createdAt: now - 11 * hr,
        likedByUser: false,
        likesCount: 27,
        likedByNames: ["阿米娅", "能天使"],
        comments: []
      },
      {
        id: "post-preset-7",
        type: "Pic.",
        author: { name: OPERATORS.closure.name, avatar: OPERATORS.closure.avatar },
        isMine: false,
        isPrivate: false,
        images: [ART.workshopDrone],
        caption: "熬夜调完第四代搬运无人机的悬停算法！结果试飞的时候它精准地把我的冰美式端到了隔壁工位……\n行吧，至少抓取精度达标了🔥\n#基建摸鱼 #工程部日常",
        createdAt: now - 16 * hr,
        likedByUser: false,
        likesCount: 22,
        likedByNames: ["凯尔希", "阿米娅"],
        comments: [
          {
            id: "c-p7-1",
            authorName: OPERATORS.kaltsit.name,
            authorAvatar: OPERATORS.kaltsit.avatar,
            text: "熬夜饮用过量咖啡不利于神经系统恢复。算法日志明天交给我看。",
            createdAt: now - 15 * hr
          }
        ]
      },
      {
        id: "post-preset-8",
        type: "Pic.",
        author: { name: OPERATORS.rosmontis.name, avatar: OPERATORS.rosmontis.avatar },
        isMine: false,
        isPrivate: false,
        images: [ART.greenhouse],
        caption: "去疗养庭院帮大家给植物浇了水。中间那盆小花今天终于开出了一朵淡黄色的花苞，记在备忘录里就不会忘记啦✨\n#罗德岛日常 #疗养庭院",
        createdAt: now - 22 * hr,
        likedByUser: true,
        likesCount: 44,
        likedByNames: ["阿米娅", "博士", "凯尔希"],
        comments: [
          {
            id: "c-p8-1",
            authorName: OPERATORS.amiya.name,
            authorAvatar: OPERATORS.amiya.avatar,
            text: "迷迭香真细心！等花全开了我们一起去拍张合照吧~",
            createdAt: now - 20 * hr
          }
        ]
      }
    ];
  }

  /* ---- Personality-Matched NPC Comment Generator ---- */
  const NPC_POOLS = [
    {
      op: OPERATORS.amiya,
      generic: [
        "看到这条动态心情一下子变好了！博士今天也辛苦啦✨",
        "哇，好棒的日常分享！我也赶紧点个赞💙",
        "罗德岛的大家能像这样轻松地聊天，真好呀~"
      ],
      keywords: [
        { match: /吃|食堂|派|面|蛋糕|咖啡|茶|美食|饭/, reply: "看起来好好吃！等会儿忙完我也想去食堂看看还有没有~" },
        { match: /加班|累|困|熬夜|摸鱼/, reply: "博士不要太勉强自己哦，适当休息一会儿效率会更高！" },
        { match: /风|云|天|夕阳|雨|花|猫/, reply: "好温柔的画面呀，感觉甲板上的风都吹过来了✨" }
      ]
    },
    {
      op: OPERATORS.exusiai,
      generic: [
        "嘿！这条动态超酷的，给老板双击点赞！",
        "哈哈哈太有生活气息了，下次聚餐记得叫上企鹅物流啊！",
        "前排围观！顺便问一句，附近有苹果派吗？:D"
      ],
      keywords: [
        { match: /吃|食堂|派|面|蛋糕|咖啡|美食/, reply: "等等，居然背着我偷偷享受美食？！位置发我，三分钟闪现！" },
        { match: /音乐|歌|听|Music/, reply: "这首节奏不错嘛！下次开派对就把它放进歌单里！" },
        { match: /加班|摸鱼|困/, reply: "摸鱼才是第一生产力！走走走，出去透口气~" }
      ]
    },
    {
      op: OPERATORS.texas,
      generic: [
        "不错，收到了。",
        "难得清闲的片刻，挺好的。",
        "路过点个赞。"
      ],
      keywords: [
        { match: /雨|夜|咖啡|车|路/, reply: "这种天气确实适合慢下来喝杯热的。" },
        { match: /吃|食堂|甜/, reply: "看起来比速食干粮强多了。" }
      ]
    },
    {
      op: OPERATORS.closure,
      generic: [
        "喔喔喔！这条动态热度涨得很快嘛，不愧是我的频道系统 :D",
        "赞已送上！顺便提醒一句，采购中心今日特惠倒计时中~",
        "截图留念！等会儿拿去做罗德岛宣传册封面（开玩笑的）"
      ],
      keywords: [
        { match: /照片|图|拍|风景/, reply: "构图很专业嘛！要不要试试工程部新研发的滤镜插件？只收成本价！" },
        { match: /加班|基建|无人机/, reply: "同为基建打工人，隔空给你送一杯虚拟冰美式☕" }
      ]
    },
    {
      op: OPERATORS.kaltsit,
      generic: [
        "适度的日常记录有助于维持心理健康。继续保持。",
        "已阅。注意作息规律，切勿因浏览终端影响休息。",
        "嗯，状态看起来还算稳定。"
      ],
      keywords: [
        { match: /熬夜|困|累|加班/, reply: "如果感到疲劳，医疗部随时可以为你安排基础体征检查。" },
        { match: /猫|动物|花|植物/, reply: "对生命保持细微的观察力，是件好事。" }
      ]
    },
    {
      op: OPERATORS.silverash,
      generic: [
        "有趣的见闻，盟友。若有闲暇，不妨来会客室共饮一杯红茶。",
        "在纷繁的局势之中，能保有这份闲适实属难得。"
      ],
      keywords: [
        { match: /雪|风|天|云|风景/, reply: "这般景致，倒让我略微想起谢拉格的清晨。" }
      ]
    },
    {
      op: OPERATORS.rosmontis,
      generic: [
        "我记住这条动态了……感觉很温暖。",
        "点了一个赞。希望以后也能看到更多这样的日常✨"
      ],
      keywords: [
        { match: /猫|花|甜|蛋糕|派/, reply: "软绵绵的感觉，看起来很让人安心呢。" }
      ]
    }
  ];

  function pickNpcComment(post, excludeIds) {
    const candidates = NPC_POOLS.filter((item) => !excludeIds.includes(item.op.id));
    if (!candidates.length) return null;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const caption = (post.caption || "") + " " + (post.coverTitle || "") + " " + (post.trackTitle || "");

    for (const kw of chosen.keywords) {
      if (kw.match.test(caption)) {
        return { op: chosen.op, text: kw.reply };
      }
    }
    const text = chosen.generic[Math.floor(Math.random() * chosen.generic.length)];
    return { op: chosen.op, text };
  }

  function pickNpcLiker(excludeNames) {
    const all = Object.values(OPERATORS).filter(
      (op) => op.id !== "doctor" && !excludeNames.includes(op.name)
    );
    if (!all.length) return null;
    return all[Math.floor(Math.random() * all.length)];
  }

  global.RHODES_DATA = {
    OPERATORS,
    ART,
    createPresetPosts,
    pickNpcComment,
    pickNpcLiker
  };
})(window);
