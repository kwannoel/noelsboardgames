import { ShelfScene } from './shelf.js';

const games = [
  {
    title: 'Chinatown', rating: 4.0, genre: 'Pure Negotiation',
    color: '#c0392b', image: 'images/chinatown.png',
    review: 'Pure negotiation game — pretending to be real estate developers and business owners, finding good opportunities. Could get boring if you keep playing with the same group, so -1 star.'
  },
  {
    title: 'Fae', rating: 4.0, genre: 'Area Control + Social Deduction',
    color: '#27ae60', image: 'images/fae.jpg',
    review: 'Area control plus social deduction — you control a tribe of fae, do rituals to earn points. The twist is that no one knows who has which tribe. Could get boring after more replays; the meta might become stale.'
  },
  {
    title: 'Catan', rating: 4.0, genre: 'Pure Negotiation',
    color: '#e67e22', image: 'images/catan.jpg',
    review: 'Pure negotiation game — negotiating for resources and doing development. Really fun with a lot of angles to think about for winning. However, new players can get easily shut out and not know how to stop leaders. It can also get bogged down without a game clock.'
  },
  {
    title: "I'm the Boss", rating: 4.5, genre: 'Pure Negotiation',
    color: '#2980b9', image: 'images/im-the-boss.jpg',
    review: "Pure negotiation game — pretending to be business owners and hustling for business. Really fast-paced and swingy with lots of big events based on the cards you have. Not the most strategic, more about fast-talking and negotiating, but really fun with the right group. -0.5 star for lack of strategy and potential repetitiveness."
  },
  {
    title: 'Zoo Vadis', rating: 4.5, genre: 'Pure Negotiation',
    color: '#8e44ad', image: 'images/zoo-vadis.jpg',
    review: "Pure negotiation game — you control a group of zoo animals trying to be the top dog by being voted up. Could get boring with lots of plays. -0.5 star for unengaged players and repetitiveness."
  },
  {
    title: 'Skull', rating: 5.0, genre: 'Social Deduction',
    color: '#e74c3c', image: 'images/skull.jpg',
    review: "Probably the best filler game I own. You can learn it quickly, play it quickly, and everyone is engaged. There's a lot of meta gaming depending on position. Lots of funny moments where you — or others — confidently bid, but end up hitting skulls."
  }
];

function renderStars(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) html += '<span class="star star--full">\u2605</span>';
    else if (rating >= i - 0.5) html += '<span class="star star--half">\u2605</span>';
    else html += '<span class="star star--empty">\u2606</span>';
  }
  return html;
}

const reviewPanel = document.getElementById('review-panel');
const thumbnailStrip = document.getElementById('thumbnail-strip');
let shelfScene = null;
let selectedIndex = -1;

function showReview(index) {
  const game = games[index];
  selectedIndex = index;
  reviewPanel.innerHTML = `
    <h2 class="review-title">${game.title}</h2>
    <div class="review-stars">${renderStars(game.rating)}</div>
    <span class="review-genre">${game.genre}</span>
    <p class="review-text">${game.review}</p>
  `;
  reviewPanel.classList.add('visible');
  updateThumbnailHighlight();
}

function hideReview() {
  reviewPanel.classList.remove('visible');
  selectedIndex = -1;
  updateThumbnailHighlight();
}

function renderThumbnails() {
  thumbnailStrip.innerHTML = '';
  games.forEach((game, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'thumbnail';
    thumb.innerHTML = `
      <div class="thumbnail-title">${game.title}</div>
      <div class="thumbnail-stars">${renderStars(game.rating)}</div>
    `;
    thumb.addEventListener('click', () => onThumbnailClick(i));
    thumbnailStrip.appendChild(thumb);
  });
}

function updateThumbnailHighlight() {
  const thumbs = thumbnailStrip.querySelectorAll('.thumbnail');
  thumbs.forEach((t, i) => t.classList.toggle('active', i === selectedIndex));
}

function onThumbnailClick(index) {
  if (shelfScene) {
    if (selectedIndex === index) {
      // Clicking same game — push back and hide review
      shelfScene.pushBack();
      hideReview();
    } else {
      // Pull out the clicked game
      shelfScene.pullOut(index, () => {
        showReview(index);
      });
    }
  } else {
    // No WebGL — just show review
    showReview(index);
  }
}

function onShelfBoxClick(index) {
  if (selectedIndex === index) {
    // Clicking pulled-out box — push it back
    shelfScene.pushBack();
    hideReview();
  } else {
    showReview(index);
  }
}

function init() {
  renderThumbnails();

  const canvas = document.getElementById('shelf-canvas');
  try {
    shelfScene = new ShelfScene(canvas, games);
    shelfScene.onBoxClick = onShelfBoxClick;
  } catch (e) {
    console.warn('WebGL not available for shelf', e);
    // Fallback: just use thumbnails for navigation, no 3D
  }
}

init();
