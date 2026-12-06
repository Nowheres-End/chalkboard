import { setStrokeTiming } from './art-strokes.js';

// Sketches based on the plant silhouettes in Coaster's four garden scenes.
// Each path is one chalk gesture, ordered from structure to detail.
const sketches = {
  wormwood: {
    color: '#b7c597',
    stems: [
      'M26 104 Q40 70 53 30 L58 10',
      'M39 72 Q29 53 16 44 M44 60 Q63 57 81 43 M49 45 Q41 29 29 22 M54 31 Q67 30 76 18'
    ],
    leaves: [
      'M58 13 Q52 4 59 2 Q64 6 58 13',
      'M31 24 Q21 25 16 22 L21 19 Q17 14 15 9 Q24 11 27 16 Q31 15 34 17 L31 24',
      'M74 21 Q75 15 81 13 L86 12 L84 18 L92 18 Q87 26 76 25',
      'M17 46 Q8 44 5 36 L11 36 L8 29 Q17 31 19 38 L25 36 Q25 42 22 49',
      'M76 46 Q74 39 82 35 L84 39 Q90 34 97 35 Q94 40 89 43 L93 46 Q88 53 79 51',
      'M39 73 Q29 66 22 71 L14 68 Q16 77 24 78 L22 83 Q32 85 39 76',
      'M35 84 Q51 81 56 72 L60 74 Q65 68 71 68 L68 76 L74 77 Q68 86 54 88 L57 92 Q46 97 35 88'
    ]
  },
  mint: {
    color: '#b9cf91',
    stems: ['M48 105 Q49 66 52 30 L53 12', 'M51 74 L28 61 M51 74 L76 60 M52 48 L31 35 M52 49 L71 35'],
    leaves: [
      'M52 30 Q39 16 53 3 Q66 15 52 30',
      'M50 48 Q30 51 17 28 L22 29 L22 24 L28 27 L31 24 Q46 28 50 48',
      'M54 49 Q58 32 79 24 L80 30 L86 29 Q82 45 54 49',
      'M50 75 Q28 78 10 55 L17 56 L16 49 L25 51 L27 47 Q44 54 50 75',
      'M53 75 Q62 51 83 48 L84 53 L91 52 L87 58 L93 59 Q83 75 53 75',
      'M49 93 Q28 93 21 77 Q36 76 49 93 M50 93 Q65 77 80 79 Q69 94 50 93'
    ]
  },
  fennel: {
    color: '#a9b991', bloom: '#dec789',
    stems: [
      'M42 105 Q46 73 51 45 L55 26 M49 59 Q39 45 28 37 M50 55 Q65 43 80 36',
      'M44 90 Q27 75 16 76 M45 83 Q26 67 17 62 M44 93 Q66 81 73 69 M47 76 Q61 68 69 56',
      'M52 36 L42 23 M54 32 L50 19 M55 29 L60 17 M54 31 L69 21 M29 38 L18 29 M29 38 L29 26 M30 38 L38 29 M80 37 L72 27 M80 37 L84 26 M80 37 L94 29'
    ],
    leaves: [
      'M17 63 L11 59 M23 68 L18 68 M28 72 L21 75 M19 76 L11 75 M28 82 L20 84',
      'M70 72 L79 65 M65 78 L76 75 M60 83 L68 84 M66 61 L72 57 M61 66 L70 64'
    ],
    blooms: [
      'M37 22 q3-6 9-2 M46 17 q5-5 10 0 M56 15 q5-4 10 1 M65 20 q6-5 10 0',
      'M13 29 q4-6 9-3 M24 25 q5-5 10 0 M33 29 q5-5 9-1 M67 26 q4-5 9-2 M80 25 q5-5 9-1 M90 29 q5-5 9-2'
    ]
  },
  hibiscus: {
    color: '#afbc92', bloom: '#df9891',
    stems: ['M36 103 Q50 74 59 44 M47 80 L25 67 M49 78 L75 68'],
    leaves: [
      'M46 80 Q21 88 12 60 L18 62 L19 57 L26 61 L29 58 Q42 64 46 80',
      'M50 79 Q66 58 86 59 L84 65 L91 65 Q80 82 50 79'
    ],
    blooms: [
      'M58 45 Q34 22 48 13 Q59 7 64 22 Q75 4 88 14 Q97 27 75 40',
      'M58 45 Q31 47 30 31 Q33 18 49 29 M58 45 Q38 61 48 68 Q64 76 69 52',
      'M63 46 Q78 45 82 57 Q95 64 99 51 Q102 37 85 33 M59 43 Q72 31 82 19',
      'M79 19 l4-7 M82 20 l6-5 M77 21 l2-6'
    ]
  },
  calendula: {
    color: '#b1bb8b', bloom: '#e0ad68',
    stems: ['M49 105 Q54 75 48 35 M51 83 Q62 71 73 58 M51 73 L30 56'],
    leaves: [
      'M51 81 Q28 86 16 77 Q36 70 51 81 M52 87 Q68 71 85 77 Q75 91 52 87',
      'M49 73 Q30 70 21 53 Q37 53 49 73 M56 79 Q69 62 82 58 Q79 73 56 79'
    ],
    blooms: [
      'M45 34 Q34 34 30 25 Q29 21 34 24 Q21 12 31 13 L40 22 Q30 4 39 8 L45 21 Q43 2 50 7 L51 21 Q58 4 63 10 L58 22 Q72 8 74 16 L65 24 Q82 16 79 23 L69 28 Q81 27 75 32 Q65 39 45 34Z',
      'M38 28 Q47 20 62 25 Q70 29 62 32 Q50 36 38 28Z',
      'M70 59 Q60 52 66 51 L71 53 L71 46 Q77 43 77 52 Q84 45 85 50 Q89 49 87 54 Q80 62 70 59'
    ]
  }
};

function drawBotanical(name) {
  const { color, bloom, stems, leaves, blooms = [] } = sketches[name];
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 108');
  svg.setAttribute('data-botanical', name);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const groups = [
    { gestures: stems, stroke: color, width: 3.4 },
    { gestures: leaves, stroke: color, width: 2.65 },
    { gestures: blooms, stroke: bloom, width: 2.85 }
  ];
  const strokes = groups.flatMap(({ gestures, stroke, width }) =>
    gestures.flatMap(gesture => gesture.match(/[Mm][^Mm]+/g).map(geometry => {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', geometry.trim());
      path.setAttribute('stroke', stroke);
      path.setAttribute('stroke-width', width);
      path.setAttribute('pathLength', '1');
      path.setAttribute('class', 'chalk-rule-line');
      return { path, length: path.getTotalLength() };
    }))
  );

  const totalLength = strokes.reduce((sum, { length }) => sum + length, 0);
  let position = 0;
  for (const { path, length } of strokes) {
    // Reserve time for small details while keeping longer lines moving at a steady pace.
    const share = .35 / strokes.length + .65 * length / totalLength;
    setStrokeTiming(path, `calc(var(--botanical-duration) * ${position})`,
      `calc(var(--botanical-duration) * ${share})`);
    svg.append(path);
    position += share;
  }
  return svg;
}

export { drawBotanical };
