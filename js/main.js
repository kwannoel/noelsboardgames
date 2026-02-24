import { ShelfScene } from './shelf.js';

const games = [
  {
    title: 'Chinatown', rating: 4.0, genre: 'Pure Negotiation',
    color: '#c0392b', image: 'images/chinatown.png',
    bgg: 'https://boardgamegeek.com/boardgame/204/chinatown',
    description: 'Players take on the role of immigrants in 1960s New York Chinatown, trying to build business empires by negotiating trades of shop tiles and real estate with fellow players.',
    review: 'Pure negotiation game — pretending to be real estate developers and business owners, finding good opportunities. Could get boring if you keep playing with the same group, so -1 star.'
  },
  {
    title: 'Fae', rating: 4.0, genre: 'Area Control + Social Deduction',
    color: '#27ae60', image: 'images/fae.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/227346/fae',
    description: 'An area control game where players move and place followers to perform rituals and earn points, with the twist that no one knows which tribe each player secretly controls.',
    review: 'Area control plus social deduction — you control a tribe of fae, do rituals to earn points. The twist is that no one knows who has which tribe. Could get boring after more replays; the meta might become stale.'
  },
  {
    title: 'Catan', rating: 4.0, genre: 'Pure Negotiation',
    color: '#e67e22', image: 'images/catan.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/13/catan',
    description: 'The classic gateway game of settling, trading, and building on the island of Catan, where resource production is driven by dice rolls and development depends on shrewd negotiation.',
    review: 'Pure negotiation game — negotiating for resources and doing development. Really fun with a lot of angles to think about for winning. However, new players can get easily shut out and not know how to stop leaders. It can also get bogged down without a game clock.'
  },
  {
    title: "I'm the Boss", rating: 4.5, genre: 'Pure Negotiation',
    color: '#2980b9', image: 'images/im-the-boss.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/115/im-the-boss',
    description: 'A fast-paced deal-making game where players race around a board trying to close business deals, using cards to muscle in on negotiations or kick others out.',
    review: "Pure negotiation game — pretending to be business owners and hustling for business. Really fast-paced and swingy with lots of big events based on the cards you have. Not the most strategic, more about fast-talking and negotiating, but really fun with the right group. -0.5 star for lack of strategy and potential repetitiveness."
  },
  {
    title: 'Zoo Vadis', rating: 4.5, genre: 'Pure Negotiation',
    color: '#8e44ad', image: 'images/zoo-vadis.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/368061/zoo-vadis',
    description: 'A negotiation game where zoo animals compete for influence by being voted through a hierarchy of committees, trading star tokens for votes to reach the top.',
    review: "Pure negotiation game — you control a group of zoo animals trying to be the top dog by being voted up. Could get boring with lots of plays. -0.5 star for unengaged players and repetitiveness."
  },
  {
    title: 'Skull', rating: 5.0, genre: 'Social Deduction',
    color: '#e74c3c', image: 'images/skull.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/92415/skull',
    description: 'A simple yet deep bluffing game where players place flower or skull coasters face-down, then bid on how many flowers they can flip without hitting a skull.',
    review: "Probably the best filler game I own. You can learn it quickly, play it quickly, and everyone is engaged. There's a lot of meta gaming depending on position. Lots of funny moments where you — or others — confidently bid, but end up hitting skulls."
  },
  {
    title: 'Genoa', rating: null, genre: 'Negotiation',
    color: '#8B4513', image: 'images/genoa.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/1345/genoa',
    description: 'Players take the part of Renaissance traders in the city of Genoa, negotiating with fellow traders to deliver goods and letters. At its core a negotiation game where your aim is to earn the most money through deal-making, fulfilling orders, and acquiring ownership of key buildings.',
    review: null
  },
  {
    title: 'Sidereal Confluence', rating: null, genre: 'Trading & Negotiation',
    color: '#1a5276', image: 'images/sidereal-confluence.png',
    bgg: 'https://boardgamegeek.com/boardgame/202426/sidereal-confluence',
    description: 'Nine unique alien races wheel, deal, plan, and develop to become the best leader of the galaxy. A massive simultaneous-play trading and negotiation game where almost everything is tradeable — resources, planets, ships, technology, and even future production.',
    review: null
  },
  {
    title: 'Dune', rating: null, genre: 'Negotiation & Warfare',
    color: '#c2952e', image: 'images/dune.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/283355/dune',
    description: 'Wildly different factions vie for control of the desert planet Arrakis through alliance and treachery. Each player controls a faction from the Dune universe with unique powers, battling for dominance in this classic game of negotiation, bluffing, and warfare.',
    review: null
  },
  {
    title: 'Cosmic Encounter', rating: null, genre: 'Negotiation & Bluffing',
    color: '#2c3e50', image: 'images/cosmic-encounter.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/39463/cosmic-encounter',
    description: 'Conquer the galaxy with shifting alliances and the unique powers of your alien race. Each player leads one of dozens of alien species, each with a game-breaking special ability, aiming to establish five colonies through negotiation, bluffing, and combat.',
    review: null
  },
  {
    title: 'Coup: Rebellion G54', rating: null, genre: 'Bluffing',
    color: '#922B21', image: 'images/coup-g54.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/148943/coup-rebellion-g54',
    description: 'A fast-paced bluffing and deduction game where the last player with influence wins. G54 adds strategic depth through character selection, with five roles chosen randomly from 25 different cards before each game.',
    review: null
  },
  {
    title: 'Bohnanza', rating: null, genre: 'Trading & Negotiation',
    color: '#6B8E23', image: 'images/bohnanza.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/11/bohnanza',
    description: 'A classic card game where you plant beans, harvest crops, and trade your way to fortune. Players must keep cards in the order drawn and can only farm a few bean types at once, forcing constant negotiation and trading.',
    review: null
  },
  {
    title: 'Hab & Gut', rating: null, genre: 'Stock Trading',
    color: '#1E8449', image: 'images/hab-and-gut.png',
    bgg: 'https://boardgamegeek.com/boardgame/38863/the-rich-and-the-good',
    description: 'A stock market game where you trade commodities using shared insider information to manipulate markets and grow your wealth. The player with the least charitable donations is eliminated — a game of greed balanced with generosity.',
    review: null
  },
  {
    title: 'Tigris & Euphrates', rating: null, genre: 'Tile Placement & Conflict',
    color: '#784212', image: 'images/tigris-euphrates.png',
    bgg: 'https://boardgamegeek.com/boardgame/42/tigris-and-euphrates',
    description: 'Regarded as Reiner Knizia\'s masterpiece, players build civilizations in ancient Mesopotamia through tile placement, managing four leaders representing farming, trading, religion, and government.',
    review: null
  },
  {
    title: 'Pit', rating: null, genre: 'Real-Time Trading',
    color: '#D4AC0D', image: 'images/pit.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/140/pit',
    description: 'A chaotic real-time card game simulating open outcry commodity trading, first published in 1904. All players trade simultaneously, blindly exchanging sets of cards while shouting the number they want to trade.',
    review: null
  },
  {
    title: 'Hansa Teutonica', rating: null, genre: 'Network Building',
    color: '#5B2C6F', image: 'images/hansa-teutonica.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/43015/hansa-teutonica',
    description: 'Build a network of merchants along the roads and market towns of the Hanseatic League. A highly interactive strategy game where players establish trade offices, improve their skills, and block each other\'s routes.',
    review: null
  },
  {
    title: 'Izayoi', rating: null, genre: 'Set Collection',
    color: '#C0392B', image: 'images/izayoi.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/315560/izayoi',
    description: 'A fast-paced Japanese game for 3-5 players about collecting beautiful Wakomonos (traditional Japanese accessories) in 15 minutes. Exceeding the master\'s score results in elimination.',
    review: null
  },
  {
    title: 'Food Chain Magnate', rating: null, genre: 'Economic Strategy',
    color: '#E74C3C', image: 'images/food-chain-magnate.png',
    bgg: 'https://boardgamegeek.com/boardgame/175914/food-chain-magnate',
    description: 'A heavy strategy game by Splotter Spellen about building a fast food empire. Players hire and manage employees through a card-driven system, competing on a variable city map through marketing, production, and sales.',
    review: null
  },
  {
    title: 'Diplomacy', rating: null, genre: 'Pure Negotiation',
    color: '#1B4F72', image: 'images/diplomacy.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/483/diplomacy',
    description: 'The classic game of pure negotiation set in pre-World War I Europe. All moves are written secretly and resolved simultaneously, with no dice — success depends entirely on alliances, persuasion, and betrayal.',
    review: null
  },
  {
    title: 'The Resistance: Avalon', rating: null, genre: 'Social Deduction',
    color: '#1F618D', image: 'images/avalon.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/128882/the-resistance-avalon',
    description: 'A social deduction game set in King Arthur\'s legendary realm where 5-10 players take secret roles as loyal servants or Mordred\'s minions. Merlin knows the traitors but must stay hidden.',
    review: null
  },
  {
    title: 'Cockroach Poker', rating: null, genre: 'Bluffing',
    color: '#6C3483', image: 'images/cockroach-poker.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/11971/cockroach-poker',
    description: 'A reverse set collection bluffing game where players pass face-down pest cards to opponents, either truthfully or deceptively declaring what the card is. Whoever collects four of any one type loses.',
    review: null
  },
  {
    title: "Dragon's Gold", rating: null, genre: 'Real-Time Negotiation',
    color: '#B7950B', image: 'images/dragons-gold.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/1042/dragons-gold',
    description: 'A real-time negotiation game where players send teams of dragon hunters to slay dragons. After each kill, participants have just 60 seconds to negotiate how to split the treasure.',
    review: null
  },
  {
    title: 'Lifeboats', rating: null, genre: 'Pure Negotiation',
    color: '#2471A3', image: 'images/lifeboats.jpg',
    bgg: 'https://boardgamegeek.com/boardgame/249/lifeboats',
    description: 'A pure negotiation game where players guide six lifeboats toward islands after a boating accident. Players vote to decide who gets thrown to the sharks — alliances and betrayals are the core.',
    review: null
  },
];

function renderStars(rating) {
  if (rating == null) return '';
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) html += '<span class="star star--full">\u2605</span>';
    else if (rating >= i - 0.5) html += '<span class="star star--half">\u2605</span>';
    else html += '<span class="star star--empty">\u2606</span>';
  }
  return html;
}

const overlay = document.getElementById('overlay');
let shelfScene = null;
let activeGameIndex = -1;
let overlayUpdateId = 0;

function positionOverlay(idx) {
  const pos = shelfScene.getBoxScreenPos(idx);
  if (!pos) return;

  const pad = 16;
  const overlayW = 300;
  let left = pos.x + pad;
  let top = pos.y;

  // If overlay would go off-screen right, flip to the left side of the box
  if (left + overlayW > window.innerWidth - pad) {
    // Get left edge of box instead
    const leftPos = shelfScene.getBoxScreenPos(idx);
    left = leftPos.x - overlayW - pad - 40; // 40 = approximate box half-width in screen space
  }

  // Clamp vertical position
  top = Math.max(pad, Math.min(top, window.innerHeight - pad - 200));

  overlay.style.left = left + 'px';
  overlay.style.top = top + 'px';
}

function showOverlay(idx) {
  const game = games[idx];
  activeGameIndex = idx;

  const starsHtml = game.rating != null
    ? `<div class="overlay-stars">${renderStars(game.rating)}</div>`
    : '';

  const reviewHtml = game.review
    ? `<div class="overlay-review-label">My Review</div><p class="overlay-review">${game.review}</p>`
    : `<p class="overlay-no-review">Not yet reviewed</p>`;

  overlay.innerHTML = `
    <div class="overlay-title">${game.title}</div>
    ${starsHtml}
    <span class="overlay-genre">${game.genre}</span><br>
    <a class="overlay-bgg" href="${game.bgg}" target="_blank" rel="noopener">View on BoardGameGeek &rarr;</a>
    <p class="overlay-description">${game.description}</p>
    ${reviewHtml}
  `;

  positionOverlay(idx);
  overlay.classList.remove('hidden');

  // Continuously update overlay position while camera pans
  const updateId = ++overlayUpdateId;
  function updatePos() {
    if (updateId !== overlayUpdateId) return;
    if (activeGameIndex !== idx) return;
    positionOverlay(idx);
    requestAnimationFrame(updatePos);
  }
  requestAnimationFrame(updatePos);
}

function hideOverlay() {
  activeGameIndex = -1;
  overlayUpdateId++;
  overlay.classList.add('hidden');
}

function init() {
  const canvas = document.getElementById('shelf-canvas');
  try {
    shelfScene = new ShelfScene(canvas, games);
    shelfScene.onGameSelect = (idx) => showOverlay(idx);
    shelfScene.onGameDeselect = () => hideOverlay();
  } catch (e) {
    console.warn('WebGL not available', e);
  }
}

init();
