import { CurtainScene } from './curtain.js';
import { CarouselScene } from './carousel.js';

const games = [
  {
    title: 'Chinatown',
    rating: 4.0,
    genre: 'Pure Negotiation',
    color: '#c0392b',
    emoji: '🏙️',
    image: 'images/chinatown.png',
    review: 'Pure negotiation game — pretending to be real estate developers and business owners, finding good opportunities. Could get boring if you keep playing with the same group, so -1 star.'
  },
  {
    title: 'Fae',
    rating: 4.0,
    genre: 'Area Control + Social Deduction',
    color: '#27ae60',
    emoji: '🧚',
    image: 'images/fae.jpg',
    review: 'Area control plus social deduction — you control a tribe of fae, do rituals to earn points. The twist is that no one knows who has which tribe. Could get boring after more replays; the meta might become stale.'
  },
  {
    title: 'Catan',
    rating: 4.0,
    genre: 'Pure Negotiation',
    color: '#e67e22',
    emoji: '🏝️',
    image: 'images/catan.jpg',
    review: 'Pure negotiation game — negotiating for resources and doing development. Really fun with a lot of angles to think about for winning. However, new players can get easily shut out and not know how to stop leaders. It can also get bogged down without a game clock.'
  },
  {
    title: "I'm the Boss",
    rating: 4.5,
    genre: 'Pure Negotiation',
    color: '#2980b9',
    emoji: '💼',
    image: 'images/im-the-boss.jpg',
    review: "Pure negotiation game — pretending to be business owners and hustling for business. Really fast-paced and swingy with lots of big events based on the cards you have. Not the most strategic, more about fast-talking and negotiating, but really fun with the right group. -0.5 star for lack of strategy and potential repetitiveness."
  },
  {
    title: 'Zoo Vadis',
    rating: 4.5,
    genre: 'Pure Negotiation',
    color: '#8e44ad',
    emoji: '🦁',
    image: 'images/zoo-vadis.jpg',
    review: "Pure negotiation game — you control a group of zoo animals trying to be the top dog by being voted up. Could get boring with lots of plays. -0.5 star for unengaged players and repetitiveness."
  },
  {
    title: 'Skull',
    rating: 5.0,
    genre: 'Social Deduction',
    color: '#e74c3c',
    emoji: '💀',
    image: 'images/skull.jpg',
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
const backToCarouselBtn = document.getElementById('back-to-carousel');

let currentIndex = 0;
let curtainOpen = false;
let animating = false;
let curtainScene = null;
let carouselScene = null;

// View state: 'closed' | 'carousel' | 'review'
let viewState = 'closed';

function renderThumbnails() {
  thumbnailStrip.innerHTML = '';
  games.forEach((game, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'thumbnail';
    thumb.innerHTML = `
      <div class="thumbnail-title">${game.title}</div>
      <div class="thumbnail-stars">${renderStars(game.rating)}</div>
    `;
    thumb.addEventListener('click', () => thumbnailClick(i));
    thumbnailStrip.appendChild(thumb);
  });
}

function renderGameContent(index) {
  const game = games[index];
  stageContent.innerHTML = `
    <img class="game-box-art" src="${game.image}" alt="${game.title} box art">
    <h2 class="game-title">${game.title}</h2>
    <div class="game-stars">${renderStars(game.rating)}</div>
    <span class="game-genre">${game.genre}</span>
    <p class="game-review">${game.review}</p>
  `;
}

/**
 * Thumbnail click: go directly to that game's review.
 * If curtain is open, close it, swap content, reopen to review.
 * If curtain is closed, set up review content and open.
 */
function thumbnailClick(index) {
  if (animating) return;
  currentIndex = index;
  updateThumbnailHighlight();

  if (curtainOpen) {
    animating = true;
    // Hide carousel if visible
    const afterHideCarousel = () => {
      closeCurtain(() => {
        renderGameContent(currentIndex);
        openCurtainToReview(() => {
          animating = false;
        });
      });
    };

    if (carouselScene && carouselScene.visible) {
      carouselScene.hide(() => {
        backToCarouselBtn.classList.remove('visible');
        afterHideCarousel();
      });
    } else {
      stageContent.classList.remove('revealed');
      backToCarouselBtn.classList.remove('visible');
      afterHideCarousel();
    }
  } else {
    // Curtain is closed
    animating = true;
    renderGameContent(currentIndex);
    openCurtainToReview(() => {
      animating = false;
    });
  }
}

function updateThumbnailHighlight() {
  const thumbs = thumbnailStrip.querySelectorAll('.thumbnail');
  thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIndex));
}

/**
 * Open curtain and show the carousel (default first-click flow).
 */
function openCurtainToCarousel(onComplete) {
  curtainOpen = true;
  viewState = 'carousel';
  stagePrompt.classList.add('hidden');
  stage.classList.add('spotlight-on');

  const curtainCanvas = document.getElementById('curtain-canvas');

  if (curtainScene) {
    curtainScene.open(() => {
      // Let pointer events pass through to carousel canvas
      curtainCanvas.style.pointerEvents = 'none';
      if (carouselScene) {
        carouselScene.show(() => {
          if (onComplete) onComplete();
        });
      } else if (onComplete) {
        onComplete();
      }
    });
  } else {
    document.querySelectorAll('.curtain-fallback').forEach(el => el.classList.add('open'));
    setTimeout(() => {
      curtainCanvas.style.pointerEvents = 'none';
      if (carouselScene) {
        carouselScene.show(() => {
          if (onComplete) onComplete();
        });
      } else if (onComplete) {
        onComplete();
      }
    }, 800);
  }
}

/**
 * Open curtain and show review content (for thumbnail direct access).
 */
function openCurtainToReview(onComplete) {
  curtainOpen = true;
  viewState = 'review';
  stagePrompt.classList.add('hidden');
  stage.classList.add('spotlight-on');
  backToCarouselBtn.classList.add('visible');

  const curtainCanvas = document.getElementById('curtain-canvas');

  if (curtainScene) {
    curtainScene.open(() => {
      // Let pointer events pass through to stage content and back button
      curtainCanvas.style.pointerEvents = 'none';
      stageContent.classList.add('revealed');
      if (onComplete) onComplete();
    });
  } else {
    document.querySelectorAll('.curtain-fallback').forEach(el => el.classList.add('open'));
    setTimeout(() => {
      curtainCanvas.style.pointerEvents = 'none';
      stageContent.classList.add('revealed');
      if (onComplete) onComplete();
    }, 800);
  }
}

function closeCurtain(onComplete) {
  curtainOpen = false;
  viewState = 'closed';
  stageContent.classList.remove('revealed');
  stage.classList.remove('spotlight-on');
  backToCarouselBtn.classList.remove('visible');

  // Re-enable pointer events on curtain canvas so it can be clicked to reopen
  const curtainCanvas = document.getElementById('curtain-canvas');
  curtainCanvas.style.pointerEvents = '';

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

/**
 * When a box in the carousel is clicked, transition to review.
 */
function onCarouselBoxClick(gameIndex) {
  if (animating) return;
  animating = true;
  currentIndex = gameIndex;
  renderGameContent(currentIndex);
  updateThumbnailHighlight();

  // Fade out carousel, then show review content
  carouselScene.hide(() => {
    viewState = 'review';
    stageContent.classList.add('revealed');
    backToCarouselBtn.classList.add('visible');
    animating = false;
  });
}

/**
 * "Back to Carousel" button: hide review, show carousel again.
 */
function onBackToCarousel() {
  if (animating) return;
  animating = true;

  stageContent.classList.remove('revealed');
  backToCarouselBtn.classList.remove('visible');

  // Small delay for content to fade, then show carousel
  setTimeout(() => {
    viewState = 'carousel';
    carouselScene.show(() => {
      animating = false;
    });
  }, 350);
}

/**
 * Curtain canvas click: first click opens to carousel.
 */
document.getElementById('curtain-canvas').addEventListener('click', () => {
  if (animating) return;
  if (!curtainOpen) {
    animating = true;
    openCurtainToCarousel(() => {
      animating = false;
    });
  }
});

backToCarouselBtn.addEventListener('click', onBackToCarousel);

leftArrow.addEventListener('click', () => {
  const newIndex = (currentIndex - 1 + games.length) % games.length;
  thumbnailClick(newIndex);
});

rightArrow.addEventListener('click', () => {
  const newIndex = (currentIndex + 1) % games.length;
  thumbnailClick(newIndex);
});

function init() {
  renderThumbnails();

  // Init curtain
  const curtainCanvas = document.getElementById('curtain-canvas');
  try {
    curtainScene = new CurtainScene(curtainCanvas);
  } catch (e) {
    console.warn('WebGL curtain not available, using CSS fallback', e);
    curtainCanvas.style.display = 'none';
    const left = document.createElement('div');
    left.className = 'curtain-fallback curtain-fallback--left';
    const right = document.createElement('div');
    right.className = 'curtain-fallback curtain-fallback--right';
    stage.appendChild(left);
    stage.appendChild(right);
  }

  // Init carousel
  const carouselCanvas = document.getElementById('carousel-canvas');
  try {
    carouselScene = new CarouselScene(carouselCanvas, games);
    carouselScene.onBoxClick = onCarouselBoxClick;
  } catch (e) {
    console.warn('Carousel WebGL not available', e);
  }
}

init();
