import rough from './vendor/rough.esm.js';
import lettering from './assets/chalk-lettering.js';
import { makeChalkLine, setStrokeTiming } from './art-strokes.js';

const svgNamespace = 'http://www.w3.org/2000/svg';

const chalkSketch = rough.generator({
  options: { roughness: 2.2, bowing: 1.4, fixedDecimalPlaceDigits: 2 }
});

// Centerlines for the capitals used on this board. Each nested path is one chalk stroke.
const chalkCapitals = {
  A: ['M9 89 L31 12 Q34 8 37 13 L59 90', 'M17 64 L50 61'],
  B: ['M12 90 L14 11', 'M14 13 C61 5 63 44 15 47', 'M17 46 C72 40 67 94 12 89'],
  C: ['M58 23 C29 -3 9 16 9 48 C7 82 32 104 57 78'],
  D: ['M12 91 Q15 54 13 11', 'M14 12 C76 1 79 99 13 89'],
  E: ['M14 13 Q12 50 13 91', 'M14 13 L56 11', 'M14 49 L48 47', 'M14 89 L57 87'],
  F: ['M12 92 L14 13 L58 11', 'M14 49 L48 48'],
  G: ['M60 25 C34 -3 9 15 9 51 C8 90 42 103 57 81 L58 54 L36 53'],
  H: ['M12 12 L13 91', 'M55 10 L54 91', 'M13 50 Q35 46 55 49'],
  I: ['M31 12 Q29 54 30 90', 'M17 13 L46 11', 'M14 90 L45 88'],
  L: ['M14 12 L13 90 Q32 90 56 87'],
  M: ['M10 91 L12 12 L34 60 L55 12 L57 91'],
  N: ['M12 91 L13 12 Q34 51 56 90 L56 10'],
  O: ['M36 11 C72 10 70 90 35 91 C0 96 0 11 36 11'],
  P: ['M13 91 L14 13 C67 4 66 53 15 50'],
  R: ['M12 91 L14 13 C65 0 66 54 14 50', 'M35 50 L58 90'],
  S: ['M56 23 C28 0 7 17 14 36 C19 53 53 47 57 66 C62 90 33 103 10 80'],
  T: ['M7 14 L62 11', 'M35 13 Q32 56 34 91'],
  U: ['M12 12 L11 65 C11 103 57 100 56 65 L57 10'],
  V: ['M9 11 Q22 58 34 90 Q48 58 59 10'],
  Y: ['M10 10 L34 47 L59 11', 'M34 47 L32 90'],
  È: ['M14 18 L13 91', 'M14 19 L55 17', 'M14 53 L48 51', 'M14 90 L57 88', 'M24 1 L38 9']
};

function pressuredOutline(path, seed, strokeIndex) {
  const length = path.getTotalLength();
  const samples = Math.max(4, Math.ceil(length / 3));
  const left = [];
  const right = [];
  for (let i = 0; i <= samples; i++) {
    const progress = i / samples;
    const at = progress * length;
    const point = path.getPointAtLength(at);
    const before = path.getPointAtLength(Math.max(0, at - 1));
    const after = path.getPointAtLength(Math.min(length, at + 1));
    const distance = Math.hypot(after.x - before.x, after.y - before.y) || 1;
    const nx = (before.y - after.y) / distance;
    const ny = (after.x - before.x) / distance;
    const rise = Math.min(1, progress * 6 + .34, (1 - progress) * 4 + .2);
    const width = rise * (5.2 + 1.65 * Math.sin(progress * 5 + seed + strokeIndex) + .7 * Math.abs(nx));
    const jitter = .65 * Math.sin(seed * 11 + i * 3.17);
    left.push(`${(point.x + nx * (width + jitter)).toFixed(2)} ${(point.y + ny * (width + jitter)).toFixed(2)}`);
    right.push(`${(point.x - nx * (width - jitter)).toFixed(2)} ${(point.y - ny * (width - jitter)).toFixed(2)}`);
  }
  return `M${left.concat(right.reverse()).join(' L')} Z`;
}

function drawChalkCapital(character, seed) {
  const centerlines = chalkCapitals[character.toUpperCase()];
  if (!centerlines) return null;
  const letter = document.createElementNS(svgNamespace, 'svg');
  letter.setAttribute('viewBox', '0 -4 69 103');
  letter.setAttribute('class', 'chalk-capital');
  letter.setAttribute('aria-hidden', 'true');
  centerlines.forEach((centerline, index) => {
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', centerline);
    path.setAttribute('d', pressuredOutline(path, seed, index));
    path.setAttribute('opacity', String(.76 + .22 * Math.abs(Math.sin(seed + index))));
    path.setAttribute('class', 'chalk-region');
    const start = `calc(var(--letter-duration) * ${index} / ${centerlines.length})`;
    const duration = `calc(var(--letter-duration) / ${centerlines.length})`;
    setStrokeTiming(path, `calc(${start} + ${duration} * .72)`, `calc(${duration} * .28)`);
    letter.append(makeChalkLine(centerline, {
      color: 'currentColor',
      width: 8.5 + Math.sin(seed + index) * 1.5,
      delay: start,
      duration
    }), path);
  });
  return letter;
}

function drawTextOutline(character, weight) {
  const glyph = lettering[weight][character] || lettering[600][character];
  if (!glyph) return null;
  const [advance, outline] = glyph;
  const letter = document.createElementNS(svgNamespace, 'svg');
  letter.setAttribute('viewBox', `0 -760 ${advance} 1000`);
  letter.setAttribute('class', 'chalk-letter');
  letter.setAttribute('aria-hidden', 'true');
  letter.style.width = `${advance / 1000}em`;
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', outline);
  letter.append(path);
  return letter;
}

function drawDivider() {
  const rule = document.createElementNS(svgNamespace, 'svg');
  rule.setAttribute('class', 'chalk-rule');
  rule.setAttribute('viewBox', '0 0 160 15');
  rule.setAttribute('aria-hidden', 'true');
  const flourishes = ['M4 8 Q37 5 69 7', 'M89 7 Q118 5 154 8'];
  flourishes.forEach((flourish, index) => {
    const line = chalkSketch.path(flourish, { seed: 3427 + index, roughness: 1.45, disableMultiStroke: true });
    for (const outline of chalkSketch.toPaths(line)) {
      const path = document.createElementNS(svgNamespace, 'path');
      path.setAttribute('d', outline.d);
      path.setAttribute('pathLength', 1);
      path.setAttribute('class', 'chalk-rule-line');
      setStrokeTiming(path, `${index * 150}ms`, '150ms');
      rule.append(path);
    }
  });
  const dot = document.createElementNS(svgNamespace, 'path');
  dot.setAttribute('d', 'M80 3 L83 7 L79 11 L76 7 Z');
  dot.setAttribute('class', 'chalk-rule-dot chalk-region');
  setStrokeTiming(dot, '125ms', '45ms');
  rule.append(dot);
  return rule;
}

export { drawChalkCapital, drawDivider, drawTextOutline };
