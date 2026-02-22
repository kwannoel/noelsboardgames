import { CurtainScene } from './curtain.js';

const games = [
  {
    title: 'Chinatown',
    rating: 4.0,
    genre: 'Pure Negotiation',
    color: '#c0392b',
    emoji: '🏙️',
    review: 'Pure negotiation game — pretending to be real estate developers and business owners, finding good opportunities. Could get boring if you keep playing with the same group, so -1 star.'
  },
  {
    title: 'Fae',
    rating: 4.0,
    genre: 'Area Control + Social Deduction',
    color: '#27ae60',
    emoji: '🧚',
    review: 'Area control plus social deduction — you control a tribe of fae, do rituals to earn points. The twist is that no one knows who has which tribe. Could get boring after more replays; the meta might become stale.'
  },
  {
    title: 'Catan',
    rating: 4.0,
    genre: 'Pure Negotiation',
    color: '#e67e22',
    emoji: '🏝️',
    review: 'Pure negotiation game — negotiating for resources and doing development. Really fun with a lot of angles to think about for winning. However, new players can get easily shut out and not know how to stop leaders. It can also get bogged down without a game clock.'
  },
  {
    title: "I'm the Boss",
    rating: 4.5,
    genre: 'Pure Negotiation',
    color: '#2980b9',
    emoji: '💼',
    review: "Pure negotiation game — pretending to be business owners and hustling for business. Really fast-paced and swingy with lots of big events based on the cards you have. Not the most strategic, more about fast-talking and negotiating, but really fun with the right group. -0.5 star for lack of strategy and potential repetitiveness."
  },
  {
    title: 'Zoo Vadis',
    rating: 4.5,
    genre: 'Pure Negotiation',
    color: '#8e44ad',
    emoji: '🦁',
    review: "Pure negotiation game — you control a group of zoo animals trying to be the top dog by being voted up. Could get boring with lots of plays. -0.5 star for unengaged players and repetitiveness."
  },
  {
    title: 'Skull',
    rating: 5.0,
    genre: 'Social Deduction',
    color: '#e74c3c',
    emoji: '💀',
    review: "Probably the best filler game I own. You can learn it quickly, play it quickly, and everyone is engaged. There's a lot of meta gaming depending on position. Lots of funny moments where you — or others — confidently bid, but end up hitting skulls."
  }
];

function renderStars(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      html += '<span class="star star--full">★</span>';
    } else if (rating >= i - 0.5) {
      html += '<span class="star star--half">★</span>';
    } else {
      html += '<span class="star star--empty">☆</span>';
    }
  }
  return html;
}

const thumbnailStrip = document.getElementById('thumbnail-strip');
const stageContent = document.getElementById('stage-content');
const stagePrompt = document.getElementById('stage-prompt');
const stage = document.querySelector('.stage');
const leftArrow = document.querySelector('.nav-arrow--left');
const rightArrow = document.querySelector('.nav-arrow--right');

let currentIndex = 0;
let curtainOpen = false;
let animating = false;
let curtainScene = null;

function renderThumbnails() {
  thumbnailStrip.innerHTML = '';
  games.forEach((game, i) => {
    const thumb = document.createElement('div');
    thumb.className = `thumbnail${i === currentIndex ? ' active' : ''}`;
    thumb.innerHTML = `
      <div class="thumbnail-title">${game.title}</div>
      <div class="thumbnail-stars">${renderStars(game.rating)}</div>
    `;
    thumb.addEventListener('click', () => selectGame(i));
    thumbnailStrip.appendChild(thumb);
  });
}

function renderGameContent(index) {
  const game = games[index];
  stageContent.innerHTML = `
    <div class="game-image-placeholder" style="background: ${game.color}20;">
      <span>${game.emoji}</span>
    </div>
    <h2 class="game-title">${game.title}</h2>
    <div class="game-stars">${renderStars(game.rating)}</div>
    <span class="game-genre">${game.genre}</span>
    <p class="game-review">${game.review}</p>
  `;
}

function selectGame(index) {
  if (index === currentIndex && !curtainOpen) return;
  if (animating) return;

  if (curtainOpen) {
    animating = true;
    closeCurtain(() => {
      currentIndex = index;
      renderGameContent(currentIndex);
      updateThumbnailHighlight();
      openCurtain(() => {
        animating = false;
      });
    });
  } else {
    currentIndex = index;
    renderGameContent(currentIndex);
    updateThumbnailHighlight();
  }
}

function updateThumbnailHighlight() {
  const thumbs = thumbnailStrip.querySelectorAll('.thumbnail');
  thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIndex));
}

function openCurtain(onComplete) {
  curtainOpen = true;
  stagePrompt.classList.add('hidden');
  stage.classList.add('spotlight-on');
  if (curtainScene) {
    curtainScene.open(() => {
      stageContent.classList.add('revealed');
      if (onComplete) onComplete();
    });
  } else {
    document.querySelectorAll('.curtain-fallback').forEach(el => el.classList.add('open'));
    setTimeout(() => {
      stageContent.classList.add('revealed');
      if (onComplete) onComplete();
    }, 800);
  }
}

function closeCurtain(onComplete) {
  curtainOpen = false;
  stageContent.classList.remove('revealed');
  stage.classList.remove('spotlight-on');
  if (curtainScene) {
    curtainScene.close(() => {
      if (onComplete) onComplete();
    });
  } else {
    document.querySelectorAll('.curtain-fallback').forEach(el => el.classList.remove('open'));
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 800);
  }
}

document.getElementById('curtain-canvas').addEventListener('click', () => {
  if (animating) return;
  if (!curtainOpen) {
    animating = true;
    openCurtain(() => { animating = false; });
  }
});

leftArrow.addEventListener('click', () => {
  const newIndex = (currentIndex - 1 + games.length) % games.length;
  selectGame(newIndex);
});

rightArrow.addEventListener('click', () => {
  const newIndex = (currentIndex + 1) % games.length;
  selectGame(newIndex);
});

function init() {
  renderGameContent(currentIndex);
  renderThumbnails();

  const canvas = document.getElementById('curtain-canvas');
  try {
    curtainScene = new CurtainScene(canvas);
  } catch (e) {
    console.warn('WebGL not available, using CSS fallback', e);
    canvas.style.display = 'none';
    const left = document.createElement('div');
    left.className = 'curtain-fallback curtain-fallback--left';
    const right = document.createElement('div');
    right.className = 'curtain-fallback curtain-fallback--right';
    stage.appendChild(left);
    stage.appendChild(right);
  }
}

init();
