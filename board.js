import { drawBotanical } from './botanicals.js';
import { drawChalkCapital, drawDivider, drawTextOutline } from './strokes.js';
import { loadChalkArtwork, renderChalkArtwork } from './art-strokes.js';

const slate = document.querySelector('.slate');
const layer = document.querySelector('#chalk-layer');
const title = layer.querySelector('h1');
const subtitle = layer.querySelector('.type');
const caption = layer.querySelector('.caption');
const strength = layer.querySelector('.strength');
const illustration = layer.querySelector('.illustration');
const feature = layer.querySelector('.feature');
const featureCopy = feature.querySelector('p');
const featureArt = feature.querySelector('.feature-art');
const nextButton = document.querySelector('#next');
const botanicalAccent = layer.querySelector('.sprig.bottom');
const greenFairy = {
  source: 'assets/chloris-drawn.svg',
  alt: 'The Green Fairy with botanical wings, raising a glass'
};
const boards = [
  {
    title: ['Absinthe', 'Free Samples'],
    subtitle: 'Find your favorite',
    description: 'Ask us for a free taste.',
    featureArt: { source: 'assets/tasting-chalk.svg', alt: 'A chalk drawing of a tasting glass and a wormwood leaf' },
    theme: 'samples'
  },
  { title: ['Chloris', 'Verte'], subtitle: 'Absinthe Verte', caption: 'The Green Fairy', art: greenFairy },
  {
    title: ['The Green', 'Hour'],
    subtitle: 'Belle Époque Paris',
    description: 'At the end of the day, Parisian cafés poured absinthe. They called it l’heure verte, the Green Hour.',
    featureArt: { source: 'assets/green-hour-chalk.svg', alt: 'A chalk drawing of an antique absinthe fountain' },
    caption: 'Ask for a free sample',
    theme: 'history', botanical: 'fennel'
  },
  { title: ['The Green', 'Fairy'], subtitle: 'A Muse for Artists', caption: 'Chloris Verte', art: greenFairy, theme: 'story' },
  {
    title: ['Bohème', 'Bleue'],
    subtitle: 'Absinthe Supérieure',
    caption: 'For Artists, Poets & Midnight Dreamers',
    art: { source: 'assets/boheme-drawn.svg', alt: 'Bohème Bleue’s blue-winged fairy raising an absinthe glass' },
    theme: 'boheme', botanical: 'fennel'
  },
  {
    title: ['The Louche'],
    subtitle: 'The cold-water ritual',
    description: 'A slow drip of cold water turns clear absinthe cloudy. That opalescent swirl is called the louche.',
    featureArt: { source: 'assets/louche-chalk.svg', alt: 'Chalk illustration of a cloud forming as water drips into absinthe' },
    caption: 'Ask for a free sample',
    theme: 'louche', botanical: 'fennel'
  },
  {
    title: ['Crimson'],
    subtitle: 'Absinthe Supérieure',
    caption: 'Hibiscus. A little spice. A rebellious spirit.',
    art: { source: 'assets/crimson-drawn.svg', alt: 'Crimson’s red-winged fairy with a hibiscus in her dress' },
    theme: 'crimson', botanical: 'hibiscus'
  },
  {
    title: ['Detour'],
    subtitle: 'Absinthe Supérieure',
    caption: 'Minus the licorice. More botanical. A different path.',
    art: { source: 'assets/detour-drawn.svg', alt: 'Detour’s amber-winged fairy raising an absinthe glass' },
    theme: 'detour', botanical: 'calendula'
  }
];
let boardIndex = 0;
let boardTimer;
let switching = false;

const fairy = document.querySelector('.fairy');
const controls = document.querySelector('.controls');
const motionButton = document.querySelector('#motion');
const replayButton = document.querySelector('#replay');
const fullscreenButton = document.querySelector('#fullscreen');
const installButton = document.querySelector('#install');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motionPreference.matches;
let hideTimer;
let installPrompt;

function letterText(element, text, duration, weight = 600) {
  const isHeadline = element === title;
  const step = duration / Math.max(1, Array.from(text.replace(/\s/gu, '')).length);
  let index = 0;
  function makeLetter(character) {
    const letter = document.createElement('span');
    letter.className = 'glyph';
    const capital = isHeadline ? drawChalkCapital(character, index + 1) : null;
    const outline = capital || drawTextOutline(character, weight);
    if (outline) {
      letter.classList.add(capital ? 'drawn-capital' : 'drawn-letter');
      letter.append(outline);
    } else {
      letter.textContent = character;
    }
    letter.style.setProperty('--letter-delay', `${index++ * step}ms`);
    letter.style.setProperty('--letter-duration', `${step}ms`);
    letter.setAttribute('aria-hidden', 'true');
    return letter;
  }

  const parts = text.split(/(\s+)/u).filter(Boolean).flatMap(part => {
    if (/^\s/u.test(part)) return [document.createTextNode(part)];
    const letters = Array.from(part, makeLetter);
    if (isHeadline) return letters;
    const word = document.createElement('span');
    word.className = 'chalk-word';
    word.setAttribute('aria-hidden', 'true');
    word.append(...letters);
    return [word];
  });
  if (isHeadline) {
    element.setAttribute('aria-label', text.replace(/\s+/gu, ' '));
  } else {
    const accessible = document.createElement('span');
    accessible.className = 'visually-hidden';
    accessible.textContent = text;
    parts.unshift(accessible);
  }
  element.classList.add('lettered');
  element.replaceChildren(...parts);
}

function setPaused(value) {
  paused = value;
  slate.classList.toggle('paused', value);
  slate.classList.toggle('motion-enabled', !value);
  motionButton.setAttribute('aria-pressed', String(value));
  motionButton.textContent = value ? 'Resume animation' : 'Pause animation';
  scheduleBoard();
}

function replay() {
  slate.classList.add('reset');
  setPaused(false);
  void fairy.offsetWidth;
  slate.classList.remove('reset');
}

function scheduleBoard() {
  clearTimeout(boardTimer);
  if (!paused && !switching && boards.length > 1) {
    boardTimer = setTimeout(nextBoard, 22000);
  }
}

function playTransition(className) {
  slate.classList.add(className);
  void layer.offsetWidth;
  const animations = layer.getAnimations?.() || [];
  return Promise.allSettled(animations.map(animation => animation.finished));
}

function renderBoard(board, artwork) {
  letterText(title, board.title.join('\n'), 1250);
  botanicalAccent.replaceChildren(drawBotanical(board.botanical || 'mint'));
  const isProduct = Boolean(board.art);
  illustration.hidden = !isProduct;
  strength.hidden = !isProduct;
  feature.hidden = isProduct;
  caption.hidden = !board.caption;
  if (!isProduct) letterText(featureCopy, board.description, 0);
  renderChalkArtwork(isProduct ? fairy : featureArt, artwork, {
    alt: (board.art || board.featureArt).alt
  });
  letterText(subtitle, board.subtitle, 650);
  if (board.caption) letterText(caption, board.caption, 950);
  layer.dataset.theme = board.theme || 'chloris';
  layer.classList.toggle('variant-art', isProduct && board.art !== greenFairy);
  layer.classList.toggle('feature-board', !isProduct);
}

async function nextBoard() {
  if (switching) return;
  switching = true;
  clearTimeout(boardTimer);
  try {
    const nextIndex = (boardIndex + 1) % boards.length;
    const board = boards[nextIndex];
    const artwork = await loadChalkArtwork((board.art || board.featureArt).source);
    if (!motionPreference.matches) await playTransition('erasing');
    boardIndex = nextIndex;
    renderBoard(board, artwork);
    slate.classList.remove('erasing');
    if (!paused) replay();
  } catch (error) {
    console.warn('Could not load the next chalkboard', error);
  } finally {
    slate.classList.remove('erasing');
    switching = false;
    scheduleBoard();
  }
}

function showControls() {
  controls.classList.add('visible');
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => controls.classList.remove('visible'), 3500);
}

function toggleFullscreen() {
  const transition = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  transition.catch(showControls);
}

const openingBoard = boards[boardIndex];
const openingArt = await loadChalkArtwork((openingBoard.art || openingBoard.featureArt).source);
renderBoard(openingBoard, openingArt);
layer.querySelector('.sprig.top').replaceChildren(drawBotanical('wormwood'));
for (const divider of layer.querySelectorAll('.divider')) divider.replaceChildren(drawDivider());
const priceAmount = layer.querySelector('.price-amount');
const priceUnit = layer.querySelector('.price-unit');
letterText(priceAmount, priceAmount.textContent, 0, 700);
letterText(priceUnit, priceUnit.textContent, 0);
letterText(strength, strength.textContent, 0);
setPaused(paused);
motionPreference.addEventListener?.('change', event => setPaused(event.matches));
motionButton.addEventListener('click', () => setPaused(!paused));
replayButton.addEventListener('click', replay);
nextButton.addEventListener('click', nextBoard);

if (document.fullscreenEnabled) {
  fullscreenButton.hidden = false;
  fullscreenButton.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    fullscreenButton.textContent = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
  });
}

window.addEventListener('pointermove', showControls);
window.addEventListener('pointerdown', showControls);
window.addEventListener('keydown', event => {
  showControls();
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key.toLowerCase() === 'p') setPaused(!paused);
  if (event.key.toLowerCase() === 'r') replay();
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'n') nextBoard();
  if (event.key.toLowerCase() === 'f' && document.fullscreenEnabled) toggleFullscreen();
});

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
  const prompt = installPrompt;
  installPrompt = undefined;
  installButton.hidden = true;
  if (prompt) await prompt.prompt();
});
window.addEventListener('appinstalled', () => {
  installPrompt = undefined;
  installButton.hidden = true;
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline setup failed', error));
}
