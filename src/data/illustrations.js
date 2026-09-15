/**
 * Hình minh hoạ tự vẽ (SVG) cho các từ khái niệm không có emoji phù hợp.
 *
 * Vì sao vẽ chứ không dùng ảnh chụp: những từ như "translucent", "one third",
 * "count back", "greater than" không có ảnh thật nào diễn tả đúng. Một hình vẽ
 * đơn giản dạy khái niệm rõ hơn, lại nhẹ, chạy offline và không vướng bản quyền.
 *
 * Mỗi hàm trả về chuỗi SVG trên khung 240x180.
 */

const INK = '#2E3A59';
const BLUE = '#5B8DEF';
const GREEN = '#2BB673';
const ORANGE = '#F2994A';
const PALE = '#E8EEF9';
const GREY = '#B9C2D6';

const svg = (body) =>
  `<svg viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;

/* ---------- mảnh ghép dùng lại ---------- */

const label = (x, y, text, size = 18, fill = INK) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}"
     text-anchor="middle" font-family="system-ui,sans-serif">${text}</text>`;

/** Dãy cột so sánh chiều cao. */
const bars = (heights, colors) =>
  heights
    .map((h, i) => {
      const w = 34;
      const gap = 18;
      const x = 40 + i * (w + gap);
      return `<rect x="${x}" y="${150 - h}" width="${w}" height="${h}" rx="6" fill="${colors[i]}"/>`;
    })
    .join('');

/** Cốc nước: fill 0..1 */
const glass = (x, fillRatio, color = BLUE) => {
  const top = 40;
  const bottom = 145;
  const halfSlope = 8; // độ thu hẹp mỗi bên từ miệng xuống đáy
  const h = (bottom - top) * fillRatio;
  const yFill = bottom - h;
  // Nội suy bề rộng mực nước theo chiều cao để nước khớp thành cốc.
  const inset = halfSlope * (1 - fillRatio);
  const body = `M${x} ${top} L${x + halfSlope} ${bottom} L${x + 52} ${bottom} L${x + 60} ${top} Z`;
  const water =
    h > 1
      ? `<path d="M${x + inset} ${yFill} L${x + halfSlope} ${bottom} L${x + 52} ${bottom} L${
          x + 60 - inset
        } ${yFill} Z" fill="${color}" opacity="0.75"/>`
      : '';
  return `<path d="${body}" fill="#fff" stroke="${GREY}" stroke-width="3"/>${water}`;
};

/** Hình tròn chia n phần, tô k phần đầu. */
const pie = (cx, cy, r, n, k) => {
  let out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const large = 1 / n > 0.5 ? 1 : 0;
    if (i < k) {
      out += `<path d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1} Z" fill="${ORANGE}"/>`;
    }
    out += `<line x1="${cx}" y1="${cy}" x2="${x0}" y2="${y0}" stroke="${INK}" stroke-width="3"/>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  return out;
};

/** Dãy số có đánh dấu, dùng cho count on / count back / position. */
const numberLine = (nums, markIdx, arrowDir) => {
  const y = 100;
  const step = 200 / (nums.length - 1);
  let out = `<line x1="20" y1="${y}" x2="220" y2="${y}" stroke="${INK}" stroke-width="3"/>`;
  nums.forEach((n, i) => {
    const x = 20 + i * step;
    const on = markIdx.includes(i);
    out += `<circle cx="${x}" cy="${y}" r="${on ? 9 : 5}" fill="${on ? ORANGE : INK}"/>`;
    out += label(x, y + 32, String(n), 16);
  });
  if (arrowDir) {
    const from = arrowDir > 0 ? 60 : 180;
    const to = arrowDir > 0 ? 180 : 60;
    out += `<path d="M${from} 62 Q120 20 ${to} 62" fill="none" stroke="${GREEN}" stroke-width="4"
      marker-end="url(#ah)"/>`;
    out = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6"
      orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${GREEN}"/></marker></defs>${out}`;
  }
  return out;
};

/** Cân hai đĩa: tilt > 0 nghĩa là bên trái nặng hơn. */
const balance = (tilt, leftR, rightR) => {
  const dy = tilt * 18;
  return `
    <line x1="120" y1="60" x2="120" y2="150" stroke="${INK}" stroke-width="5"/>
    <path d="M90 155 L150 155" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <line x1="45" y1="${60 + dy}" x2="195" y2="${60 - dy}" stroke="${INK}" stroke-width="5"
      stroke-linecap="round"/>
    <circle cx="45" cy="${60 + dy - leftR}" r="${leftR}" fill="${BLUE}"/>
    <circle cx="195" cy="${60 - dy - rightR}" r="${rightR}" fill="${ORANGE}"/>`;
};

/** Tia sáng chiếu vào một tấm vật liệu, rồi đi qua theo tỉ lệ. */
const lightThrough = (passRatio, plateFill, plateOpacity) => {
  const rays = [60, 90, 120].map((y) => {
    const through =
      passRatio > 0
        ? `<line x1="132" y1="${y}" x2="210" y2="${y}" stroke="${ORANGE}" stroke-width="4"
             opacity="${passRatio}" stroke-linecap="round"/>`
        : '';
    return `<line x1="30" y1="${y}" x2="108" y2="${y}" stroke="${ORANGE}" stroke-width="4"
      stroke-linecap="round"/>${through}`;
  });
  return `
    ${rays.join('')}
    <rect x="108" y="30" width="24" height="120" rx="4" fill="${plateFill}"
      opacity="${plateOpacity}" stroke="${INK}" stroke-width="3"/>`;
};

/* ---------- bộ hình ---------- */

export const ILLUSTRATIONS = {
  /* ===== English ===== */
  timeline: () =>
    svg(`${numberLine(['', '', '', '', ''], [0, 2, 4], 0)}
      ${label(20, 60, '🌱', 26)}${label(120, 60, '🌿', 26)}${label(220, 60, '🌳', 26)}
      ${label(120, 150, 'thời gian →', 15, GREY)}`),

  different: () =>
    svg(`<circle cx="55" cy="90" r="30" fill="${BLUE}"/>
      <circle cx="120" cy="90" r="30" fill="${BLUE}"/>
      <rect x="155" y="60" width="60" height="60" rx="8" fill="${ORANGE}"/>
      ${label(185, 155, '≠', 26, ORANGE)}`),

  /* ===== Science ===== */
  root: () =>
    svg(`<line x1="120" y1="20" x2="120" y2="95" stroke="${GREEN}" stroke-width="7"/>
      <ellipse cx="100" cy="40" rx="22" ry="13" fill="${GREEN}"/>
      <ellipse cx="142" cy="55" rx="22" ry="13" fill="${GREEN}"/>
      <line x1="10" y1="95" x2="230" y2="95" stroke="#C69C6D" stroke-width="4"/>
      <rect x="10" y="95" width="220" height="70" fill="#C69C6D" opacity="0.3"/>
      <path d="M120 95 L120 140 M120 115 L90 150 M120 115 L152 150 M120 130 L104 160 M120 130 L138 160"
        stroke="#8B5A2B" stroke-width="5" fill="none" stroke-linecap="round"/>`),

  stem: () =>
    svg(`<rect x="112" y="45" width="16" height="105" rx="6" fill="${GREEN}"/>
      <ellipse cx="85" cy="75" rx="26" ry="14" fill="${GREEN}" opacity="0.6"/>
      <ellipse cx="155" cy="100" rx="26" ry="14" fill="${GREEN}" opacity="0.6"/>
      <circle cx="120" cy="35" r="18" fill="${ORANGE}"/>
      <path d="M150 62 L134 82" stroke="${INK}" stroke-width="3"/>
      ${label(180, 58, 'stem', 16, INK)}`),

  trunk: () =>
    svg(`<circle cx="120" cy="55" r="45" fill="${GREEN}"/>
      <rect x="103" y="95" width="34" height="60" rx="5" fill="#8B5A2B"/>
      <path d="M103 110 h34 M103 128 h34" stroke="#6B4423" stroke-width="2"/>
      <path d="M155 125 L142 125" stroke="${INK}" stroke-width="3"/>
      ${label(190, 130, 'trunk', 16)}`),

  size: () =>
    svg(`<circle cx="50" cy="110" r="16" fill="${BLUE}"/>
      <circle cx="115" cy="98" r="28" fill="${BLUE}"/>
      <circle cx="190" cy="82" r="44" fill="${BLUE}"/>
      ${label(120, 168, 'nhỏ  →  vừa  →  to', 16, GREY)}`),

  shape: () =>
    svg(`<circle cx="55" cy="60" r="26" fill="${BLUE}"/>
      <rect x="130" y="34" width="52" height="52" rx="6" fill="${ORANGE}"/>
      <path d="M55 105 L85 155 L25 155 Z" fill="${GREEN}"/>
      <path d="M156 102 L184 122 L173 154 L139 154 L128 122 Z" fill="#9B6FDE"/>`),

  shadow: () =>
    svg(`<circle cx="42" cy="55" r="18" fill="${ORANGE}"/>
      <g stroke="${ORANGE}" stroke-width="3" stroke-linecap="round">
        <line x1="42" y1="25" x2="42" y2="14"/><line x1="66" y1="38" x2="76" y2="30"/>
      </g>
      <rect x="110" y="55" width="26" height="80" rx="4" fill="${INK}"/>
      <ellipse cx="190" cy="140" rx="55" ry="14" fill="${INK}" opacity="0.35"/>
      <path d="M136 135 L235 140" stroke="${INK}" stroke-width="0"/>`),

  darkness: () =>
    svg(`<rect x="0" y="0" width="240" height="180" fill="#121A2B"/>
      <circle cx="60" cy="45" r="2.5" fill="#fff"/><circle cx="185" cy="38" r="2" fill="#fff"/>
      <circle cx="120" cy="70" r="1.8" fill="#fff"/><circle cx="210" cy="95" r="2.2" fill="#fff"/>
      <circle cx="35" cy="110" r="1.6" fill="#fff"/>
      <path d="M150 120 a34 34 0 1 1 -34 -34 a26 26 0 0 0 34 34 z" fill="#F7E08A"/>`),

  oxygen: () =>
    svg(`<circle cx="95" cy="90" r="34" fill="${BLUE}"/>
      <circle cx="152" cy="90" r="34" fill="${BLUE}"/>
      ${label(95, 99, 'O', 30, '#fff')}${label(152, 99, 'O', 30, '#fff')}
      ${label(120, 160, 'O₂', 22, INK)}`),

  carbonDioxide: () =>
    svg(`<circle cx="60" cy="90" r="26" fill="${BLUE}"/>
      <circle cx="120" cy="90" r="34" fill="${INK}"/>
      <circle cx="180" cy="90" r="26" fill="${BLUE}"/>
      ${label(60, 98, 'O', 22, '#fff')}${label(120, 100, 'C', 28, '#fff')}
      ${label(180, 98, 'O', 22, '#fff')}${label(120, 162, 'CO₂', 22, INK)}`),

  photosynthesis: () =>
    svg(`<circle cx="36" cy="34" r="18" fill="${ORANGE}"/>
      <g stroke="${ORANGE}" stroke-width="3" stroke-linecap="round">
        <line x1="36" y1="6" x2="36" y2="0"/><line x1="60" y1="18" x2="66" y2="12"/>
        <line x1="62" y1="48" x2="70" y2="52"/>
      </g>
      <path d="M62 44 L100 76" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/>
      <rect x="114" y="70" width="12" height="80" rx="4" fill="${GREEN}"/>
      <ellipse cx="86" cy="86" rx="30" ry="16" fill="${GREEN}"/>
      <ellipse cx="154" cy="104" rx="30" ry="16" fill="${GREEN}"/>
      ${label(196, 56, 'O₂', 20, BLUE)}
      <path d="M170 74 L188 64" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>
      ${label(40, 120, 'CO₂', 18, INK)}
      <path d="M62 126 L100 122" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      ${label(120, 172, '💧 nước + ☀️ ánh sáng', 14, GREY)}`),

  transparent: () => svg(lightThrough(1, '#DFF3FF', 0.45) + label(120, 172, '100% ánh sáng qua', 14, GREY)),
  translucent: () => svg(lightThrough(0.4, '#CFE3F5', 0.85) + label(120, 172, 'một phần qua', 14, GREY)),
  opaque: () => svg(lightThrough(0, '#5A6478', 1) + label(120, 172, 'không qua được', 14, GREY)),

  reflection: () =>
    svg(`<rect x="112" y="20" width="16" height="140" rx="4" fill="#BFE3F5" stroke="${INK}" stroke-width="3"/>
      <path d="M20 40 L108 90" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/>
      <path d="M108 90 L20 140" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/>
      <path d="M108 40 L108 140" stroke="${GREY}" stroke-width="2" stroke-dasharray="5 5"/>
      ${label(60, 30, '☀️', 22)}${label(60, 168, '👁️', 22)}`),

  /* ===== Maths ===== */
  ones: () =>
    svg(`${Array.from({ length: 4 })
      .map((_, i) => `<rect x="${60 + i * 30}" y="80" width="20" height="20" rx="3" fill="${BLUE}"/>`)
      .join('')}
      ${label(120, 150, '4 đơn vị', 18)}`),

  tens: () =>
    svg(`${Array.from({ length: 3 })
      .map(
        (_, i) =>
          `<rect x="${52 + i * 50}" y="40" width="22" height="100" rx="4" fill="${GREEN}"/>` +
          Array.from({ length: 10 })
            .map((__, j) => `<line x1="${52 + i * 50}" y1="${50 + j * 10}" x2="${74 + i * 50}" y2="${50 + j * 10}" stroke="#fff" stroke-width="1.5"/>`)
            .join('')
      )
      .join('')}
      ${label(120, 168, '3 chục = 30', 18)}`),

  hundreds: () =>
    svg(`${[0, 1].map((k) => {
      const ox = 40 + k * 90;
      let cells = '';
      for (let r = 0; r < 10; r++)
        for (let c = 0; c < 10; c++)
          cells += `<rect x="${ox + c * 7}" y="${45 + r * 7}" width="6" height="6" fill="${ORANGE}"/>`;
      return cells;
    }).join('')}
      ${label(120, 160, '2 trăm = 200', 18)}`),

  more: () => svg(bars([50, 110], [GREY, GREEN]) + label(120, 172, 'nhiều hơn ▲', 16, GREEN)),
  less: () => svg(bars([110, 50], [GREY, BLUE]) + label(120, 172, 'ít hơn ▼', 16, BLUE)),
  biggest: () => svg(bars([50, 80, 125], [GREY, GREY, ORANGE]) + label(120, 172, 'lớn nhất', 16, ORANGE)),
  smallest: () => svg(bars([125, 80, 45], [GREY, GREY, BLUE]) + label(120, 172, 'nhỏ nhất', 16, BLUE)),
  taller: () =>
    svg(`<rect x="62" y="100" width="34" height="50" rx="5" fill="${GREY}"/>
      <rect x="146" y="45" width="34" height="105" rx="5" fill="${GREEN}"/>
      <path d="M200 45 L200 150" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>
      ${label(120, 172, 'cao hơn', 16, GREEN)}`),
  shorter: () =>
    svg(`<rect x="62" y="45" width="34" height="105" rx="5" fill="${GREY}"/>
      <rect x="146" y="105" width="34" height="45" rx="5" fill="${BLUE}"/>
      ${label(120, 172, 'thấp / ngắn hơn', 16, BLUE)}`),
  longer: () =>
    svg(`<rect x="30" y="62" width="100" height="22" rx="8" fill="${GREY}"/>
      <rect x="30" y="104" width="180" height="22" rx="8" fill="${GREEN}"/>
      ${label(120, 168, 'dài hơn', 16, GREEN)}`),
  height: () =>
    svg(`<rect x="90" y="50" width="60" height="100" rx="6" fill="${PALE}" stroke="${INK}" stroke-width="3"/>
      <path d="M180 50 L180 150" stroke="${ORANGE}" stroke-width="4" marker-start="url(#a1)" marker-end="url(#a1)"/>
      <defs><marker id="a1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0 L10 5 L0 10 z" fill="${ORANGE}"/></marker></defs>
      ${label(208, 105, 'h', 20, ORANGE)}`),
  compare: () =>
    svg(`<circle cx="62" cy="90" r="34" fill="${BLUE}"/>
      <circle cx="178" cy="90" r="20" fill="${ORANGE}"/>
      ${label(120, 100, '>', 40, INK)}`),
  greaterThan: () =>
    svg(`${label(50, 108, '8', 46, INK)}${label(120, 112, '>', 56, GREEN)}${label(192, 108, '3', 46, INK)}
      ${label(120, 162, 'lớn hơn', 16, GREEN)}`),
  lessThan: () =>
    svg(`${label(50, 108, '3', 46, INK)}${label(120, 112, '<', 56, BLUE)}${label(192, 108, '8', 46, INK)}
      ${label(120, 162, 'bé hơn', 16, BLUE)}`),
  heavier: () => svg(balance(1, 26, 14) + label(120, 174, 'nặng hơn', 16, BLUE)),
  lighter: () => svg(balance(-1, 14, 26) + label(120, 174, 'nhẹ hơn', 16, BLUE)),
  amount: () =>
    svg(
      Array.from({ length: 7 })
        .map(
          (_, i) =>
            `<circle cx="${52 + (i % 4) * 46}" cy="${58 + Math.floor(i / 4) * 52}" r="18" fill="${BLUE}"/>`
        )
        .join('') + label(120, 168, '7 cái', 18, INK)
    ),
  full: () => svg(glass(90, 0.95) + label(120, 172, 'đầy', 16, BLUE)),
  empty: () => svg(glass(90, 0.0) + label(120, 172, 'rỗng', 16, GREY)),
  capacity: () =>
    svg(glass(30, 0.5) + glass(100, 0.8) + glass(170, 0.25) + label(120, 172, 'sức chứa', 15, GREY)),
  litre: () =>
    svg(glass(90, 0.85, GREEN) + label(120, 30, '1 L', 22, GREEN) + label(120, 172, '1 lít', 15, GREY)),
  half: () => svg(pie(120, 88, 56, 2, 1) + label(120, 172, '1/2', 18, ORANGE)),
  oneThird: () => svg(pie(120, 88, 56, 3, 1) + label(120, 172, '1/3', 18, ORANGE)),
  oneQuarter: () => svg(pie(120, 88, 56, 4, 1) + label(120, 172, '1/4', 18, ORANGE)),
  whole: () => svg(pie(120, 88, 56, 4, 4) + label(120, 172, '1 nguyên = 4/4', 16, ORANGE)),
  equalParts: () =>
    svg(`<rect x="30" y="55" width="180" height="70" rx="6" fill="${PALE}" stroke="${INK}" stroke-width="3"/>
      <line x1="75" y1="55" x2="75" y2="125" stroke="${INK}" stroke-width="3"/>
      <line x1="120" y1="55" x2="120" y2="125" stroke="${INK}" stroke-width="3"/>
      <line x1="165" y1="55" x2="165" y2="125" stroke="${INK}" stroke-width="3"/>
      ${label(120, 160, '4 phần bằng nhau', 16, GREY)}`),
  numerator: () =>
    svg(`${label(120, 78, '3', 52, ORANGE)}
      <line x1="80" y1="92" x2="160" y2="92" stroke="${INK}" stroke-width="5"/>
      ${label(120, 146, '4', 52, INK)}
      <path d="M150 62 L182 50" stroke="${ORANGE}" stroke-width="3"/>
      ${label(200, 46, '↑', 20, ORANGE)}`),
  share: () =>
    svg(`${label(120, 34, '🍪🍪🍪🍪🍪🍪', 20)}
      <path d="M120 44 L70 78 M120 44 L170 78" stroke="${INK}" stroke-width="3"/>
      ${label(70, 108, '🍪🍪🍪', 18)}${label(170, 108, '🍪🍪🍪', 18)}
      ${label(70, 140, '🧒', 24)}${label(170, 140, '🧒', 24)}
      ${label(120, 172, 'chia đều', 15, GREY)}`),
  countOn: () => svg(numberLine([3, 4, 5, 6, 7], [0, 4], 1) + label(120, 160, 'đếm tiến', 15, GREEN)),
  countBack: () => svg(numberLine([3, 4, 5, 6, 7], [0, 4], -1) + label(120, 160, 'đếm lùi', 15, GREEN)),
  position: () =>
    svg(`${['🐭', '🐰', '🐻', '🦊'].map((a, i) => label(45 + i * 50, 96, a, 30)).join('')}
      <circle cx="145" cy="86" r="30" fill="none" stroke="${ORANGE}" stroke-width="4"/>
      ${label(145, 150, 'thứ 3', 17, ORANGE)}`),
  rounds: () => svg(numberLine([10, '', '', 17, '', 20], [3, 5], 1) + label(120, 160, '17 → 20', 16, GREEN)),
  estimate: () =>
    svg(`${Array.from({ length: 23 })
      .map((_, i) => `<circle cx="${34 + (i % 8) * 24}" cy="${44 + Math.floor(i / 8) * 26}" r="8" fill="${BLUE}" opacity="0.8"/>`)
      .join('')}
      ${label(120, 152, 'khoảng 20 ?', 20, ORANGE)}`),
  approximately: () =>
    svg(`${label(70, 104, '19', 40, INK)}${label(120, 104, '≈', 44, ORANGE)}${label(178, 104, '20', 40, INK)}
      ${label(120, 156, 'xấp xỉ', 16, ORANGE)}`),
};

export function hasIllustration(key) {
  return Boolean(key && ILLUSTRATIONS[key]);
}

export function renderIllustration(key) {
  const fn = ILLUSTRATIONS[key];
  return fn ? fn() : null;
}
