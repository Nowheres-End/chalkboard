const svgNamespace = 'http://www.w3.org/2000/svg';
const artworkCache = new Map();

function svgElement(name, attributes = {}) {
  const element = document.createElementNS(svgNamespace, name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  return element;
}

function setStrokeTiming(element, delay, duration) {
  element.style.setProperty('--pass-delay', delay);
  element.style.setProperty('--pass-duration', duration);
}

function makeChalkLine(path, { color, width, delay, duration }) {
  const line = svgElement('path', {
    d: path, fill: 'none', stroke: color, 'stroke-width': width,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    pathLength: 1, class: 'chalk-line'
  });
  setStrokeTiming(line, delay, duration);
  return line;
}

function renderChalkArtwork(slot, artwork, { alt = '' } = {}) {
  const svg = document.importNode(artwork, true);
  if (alt) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', alt);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  const contours = svgElement('g', { 'aria-hidden': 'true' });
  const contourWidth = Math.max(1.8, Number(svg.getAttribute('width')) / 310);
  for (const band of [...svg.children]) {
    const onset = `calc(var(--pass-step) * ${Number(band.dataset.band)})`;
    band.classList.add('chalk-region');
    setStrokeTiming(band, `calc(${onset} + var(--pass-step) * .49)`, 'calc(var(--pass-step) * .48)');
    for (const [index, path] of [...band.querySelectorAll('[data-trace]')].entries()) {
      contours.append(makeChalkLine(path.getAttribute('d'), {
        color: path.dataset.trace,
        width: contourWidth,
        delay: `calc(${onset} + var(--pass-step) * ${index * .04})`,
        duration: 'calc(var(--pass-step) * .8)'
      }));
    }
  }
  svg.append(contours);
  slot.replaceChildren(svg);
}

function loadChalkArtwork(source) {
  if (!artworkCache.has(source)) {
    const loading = fetch(source).then(async response => {
      if (!response.ok) throw new Error(`Artwork unavailable: ${source}`);
      const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
      if (svg.namespaceURI !== svgNamespace || svg.localName !== 'svg' ||
          !svg.querySelector('g[data-band]') || svg.querySelector('script, image, foreignObject')) {
        throw new Error(`Invalid vector artwork: ${source}`);
      }
      return svg;
    }).catch(error => {
      artworkCache.delete(source);
      throw error;
    });
    artworkCache.set(source, loading);
  }
  return artworkCache.get(source);
}

export { loadChalkArtwork, makeChalkLine, renderChalkArtwork, setStrokeTiming };
