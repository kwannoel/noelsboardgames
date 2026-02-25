import { ShelfScene } from './shelf.js';

// boxInches: [width, height, depth] in inches
const games = [
  {
    title: 'Chinatown', rating: 4.0, genre: 'Pure Negotiation',
    color: '#c0392b', image: 'images/chinatown.png', boxInches: [12, 8.75, 1.75],
    bgg: 'https://boardgamegeek.com/boardgame/204/chinatown',
    description: 'Players take on the role of immigrants in 1960s New York Chinatown, trying to build business empires by negotiating trades of shop tiles and real estate with fellow players.',
    review: 'Pure negotiation game — pretending to be real estate developers and business owners, finding good opportunities. Could get boring if you keep playing with the same group, so -1 star.'
  },
  {
    title: 'Fae', rating: 4.0, genre: 'Area Control + Social Deduction',
    color: '#27ae60', image: 'images/fae.jpg', boxInches: [12, 9, 1.75],
    bgg: 'https://boardgamegeek.com/boardgame/227346/fae',
    description: 'An area control game where players move and place followers to perform rituals and earn points, with the twist that no one knows which tribe each player secretly controls.',
    review: 'Area control plus social deduction — you control a tribe of fae, do rituals to earn points. The twist is that no one knows who has which tribe. Could get boring after more replays; the meta might become stale.'
  },
  {
    title: 'Catan', rating: 4.0, genre: 'Pure Negotiation',
    color: '#e67e22', image: 'images/catan.jpg', boxInches: [11.63, 9.5, 3],
    bgg: 'https://boardgamegeek.com/boardgame/13/catan',
    description: 'The classic gateway game of settling, trading, and building on the island of Catan, where resource production is driven by dice rolls and development depends on shrewd negotiation.',
    review: 'Pure negotiation game — negotiating for resources and doing development. Really fun with a lot of angles to think about for winning. However, new players can get easily shut out and not know how to stop leaders. It can also get bogged down without a game clock.'
  },
  {
    title: "I'm the Boss", rating: 4.5, genre: 'Pure Negotiation',
    color: '#2980b9', image: 'images/im-the-boss.jpg', boxInches: [10.2, 10.12, 2.28],
    bgg: 'https://boardgamegeek.com/boardgame/115/im-the-boss',
    description: 'A fast-paced deal-making game where players race around a board trying to close business deals, using cards to muscle in on negotiations or kick others out.',
    review: "Pure negotiation game — pretending to be business owners and hustling for business. Really fast-paced and swingy with lots of big events based on the cards you have. Not the most strategic, more about fast-talking and negotiating, but really fun with the right group. -0.5 star for lack of strategy and potential repetitiveness."
  },
  {
    title: 'Zoo Vadis', rating: 4.5, genre: 'Pure Negotiation',
    color: '#8e44ad', image: 'images/zoo-vadis.jpg', boxInches: [12.5, 9, 2.5],
    bgg: 'https://boardgamegeek.com/boardgame/368061/zoo-vadis',
    description: 'A negotiation game where zoo animals compete for influence by being voted through a hierarchy of committees, trading star tokens for votes to reach the top.',
    review: "Pure negotiation game — you control a group of zoo animals trying to be the top dog by being voted up. Could get boring with lots of plays. -0.5 star for unengaged players and repetitiveness."
  },
  {
    title: 'Skull', rating: 5.0, genre: 'Bluffing',
    color: '#e74c3c', image: 'images/skull.jpg', boxInches: [5.25, 5.25, 2],
    bgg: 'https://boardgamegeek.com/boardgame/92415/skull',
    description: 'A deceptively simple bluffing game where players place flower or skull coasters face-down, then bid on how many flowers they can flip without hitting a skull. Easy to learn, impossible to master.',
    review: "Probably the best filler game I own. You can learn it quickly, play it quickly, and everyone is engaged. There's a lot of meta gaming depending on position. Lots of funny moments where you — or others — confidently bid, but end up hitting skulls."
  },
  {
    title: 'Genoa', rating: null, genre: 'Negotiation',
    color: '#8B4513', image: 'images/genoa.jpg', boxInches: [15, 11, 3],
    bgg: 'https://boardgamegeek.com/boardgame/1345/genoa',
    description: 'Players take the part of Renaissance traders in the city of Genoa, negotiating with fellow traders to deliver goods and letters. At its core a negotiation game where your aim is to earn the most money through deal-making, fulfilling orders, and acquiring ownership of key buildings.',
    review: null
  },
  {
    title: 'Sidereal Confluence', rating: null, genre: 'Trading & Negotiation',
    color: '#1a5276', image: 'images/sidereal-confluence.png', boxInches: [12.52, 12.36, 4.09],
    bgg: 'https://boardgamegeek.com/boardgame/202426/sidereal-confluence',
    description: 'Nine unique alien races wheel, deal, plan, and develop to become the best leader of the galaxy. A massive simultaneous-play trading and negotiation game where almost everything is tradeable — resources, planets, ships, technology, and even future production.',
    review: null
  },
  {
    title: 'Dune', rating: null, genre: 'Negotiation & Warfare',
    color: '#c2952e', image: 'images/dune.jpg', boxInches: [10.6, 10.6, 2.6],
    bgg: 'https://boardgamegeek.com/boardgame/283355/dune',
    description: 'Wildly different factions vie for control of the desert planet Arrakis through alliance and treachery. Each player controls a faction from the Dune universe with unique powers, battling for dominance in this classic game of negotiation, bluffing, and warfare.',
    review: null
  },
  {
    title: 'Cosmic Encounter', rating: 3.5, genre: 'Negotiation & Bluffing',
    color: '#2c3e50', image: 'images/cosmic-encounter.jpg', boxInches: [11.75, 11.75, 2.75],
    bgg: 'https://boardgamegeek.com/boardgame/39463/cosmic-encounter',
    description: 'Each player leads one of dozens of alien species — each with a game-breaking special ability — aiming to establish five colonies on opponents\' planets through shifting alliances, negotiation, bluffing, and combat.',
    review: "Fun game, must have at least 5 players to be fun IMO. Feels a little \"thin\" at times, with its randomness of card draws. Little bit lacking in strategy. I approach this more as a social game, rather than a thinky, strategic one."
  },
  {
    title: 'Coup: Rebellion G54', rating: null, genre: 'Bluffing',
    color: '#922B21', image: 'images/coup-g54.jpg', boxInches: [9.75, 7.75, 3.5],
    bgg: 'https://boardgamegeek.com/boardgame/148943/coup-rebellion-g54',
    description: 'A fast-paced bluffing and deduction game where the last player with influence wins. G54 adds strategic depth through character selection, with five roles chosen randomly from 25 different cards before each game.',
    review: null
  },
  {
    title: 'Bohnanza', rating: null, genre: 'Trading & Negotiation',
    color: '#6B8E23', image: 'images/bohnanza.jpg', boxInches: [4.9, 3.8, 1.2],
    bgg: 'https://boardgamegeek.com/boardgame/11/bohnanza',
    description: 'A classic card game where you plant beans, harvest crops, and trade your way to fortune. Players must keep cards in the order drawn and can only farm a few bean types at once, forcing constant negotiation and trading.',
    review: null
  },
  {
    title: 'Hab & Gut', rating: null, genre: 'Stock Trading',
    color: '#1E8449', image: 'images/hab-and-gut.png', boxInches: [11.75, 9, 2.25],
    bgg: 'https://boardgamegeek.com/boardgame/38863/the-rich-and-the-good',
    description: 'A stock market game where you trade commodities using shared insider information to manipulate markets and grow your wealth. The player with the least charitable donations is eliminated — a game of greed balanced with generosity.',
    review: null
  },
  {
    title: 'Tigris & Euphrates', rating: null, genre: 'Tile Placement & Conflict',
    color: '#784212', image: 'images/tigris-euphrates.png', boxInches: [12, 12, 2.5],
    bgg: 'https://boardgamegeek.com/boardgame/42/tigris-and-euphrates',
    description: 'Regarded as Reiner Knizia\'s masterpiece, players build civilizations in ancient Mesopotamia through tile placement, managing four leaders representing farming, trading, religion, and government.',
    review: null
  },
  {
    title: 'Pit', rating: null, genre: 'Real-Time Trading',
    color: '#D4AC0D', image: 'images/pit.jpg', boxInches: [6.13, 4.75, 2.5],
    bgg: 'https://boardgamegeek.com/boardgame/140/pit',
    description: 'A chaotic real-time card game simulating open outcry commodity trading, first published in 1904. All players trade simultaneously, blindly exchanging sets of cards while shouting the number they want to trade.',
    review: null
  },
  {
    title: 'Hansa Teutonica', rating: null, genre: 'Network Building',
    color: '#5B2C6F', image: 'images/hansa-teutonica.jpg', boxInches: [12.4, 8.86, 2.76],
    bgg: 'https://boardgamegeek.com/boardgame/43015/hansa-teutonica',
    description: 'Build a network of merchants along the roads and market towns of the Hanseatic League. A highly interactive strategy game where players establish trade offices, improve their skills, and block each other\'s routes.',
    review: null
  },
  {
    title: 'Izayoi', rating: null, genre: 'Set Collection',
    color: '#C0392B', image: 'images/izayoi.jpg', boxInches: [10.2, 7.5, 1.5],
    bgg: 'https://boardgamegeek.com/boardgame/315560/izayoi',
    description: 'A fast-paced Japanese game for 3-5 players about collecting beautiful Wakomonos (traditional Japanese accessories) in 15 minutes. Exceeding the master\'s score results in elimination.',
    review: null
  },
  {
    title: 'Food Chain Magnate', rating: null, genre: 'Economic Strategy',
    color: '#E74C3C', image: 'images/food-chain-magnate.png', boxInches: [12.5, 9, 2.25],
    bgg: 'https://boardgamegeek.com/boardgame/175914/food-chain-magnate',
    description: 'A heavy strategy game by Splotter Spellen about building a fast food empire. Players hire and manage employees through a card-driven system, competing on a variable city map through marketing, production, and sales.',
    review: null
  },
  {
    title: 'Diplomacy', rating: null, genre: 'Pure Negotiation',
    color: '#1B4F72', image: 'images/diplomacy.jpg', boxInches: [10.5, 10.5, 2.25],
    bgg: 'https://boardgamegeek.com/boardgame/483/diplomacy',
    description: 'The classic game of pure negotiation set in pre-World War I Europe. All moves are written secretly and resolved simultaneously, with no dice — success depends entirely on alliances, persuasion, and betrayal.',
    review: null
  },
  {
    title: 'Avalon', rating: null, genre: 'Social Deduction',
    color: '#1F618D', image: 'images/avalon.png', boxInches: [10.2, 10.2, 2.75],
    bgg: 'https://boardgamegeek.com/boardgame/128882/the-resistance-avalon',
    description: 'A social deduction game set in King Arthur\'s legendary realm where 5-10 players take secret roles as loyal servants or Mordred\'s minions. Merlin knows the traitors but must stay hidden.',
    review: null
  },
  {
    title: 'Cockroach Poker', rating: null, genre: 'Bluffing',
    color: '#6C3483', image: 'images/cockroach-poker.jpg', boxInches: [4.5, 4.5, 1.5],
    bgg: 'https://boardgamegeek.com/boardgame/11971/cockroach-poker',
    description: 'A reverse set collection bluffing game where players pass face-down pest cards to opponents, either truthfully or deceptively declaring what the card is. Whoever collects four of any one type loses.',
    review: null
  },
  {
    title: "Dragon's Gold", rating: null, genre: 'Real-Time Negotiation',
    color: '#B7950B', image: 'images/dragons-gold.jpg', boxInches: [9, 9, 3],
    bgg: 'https://boardgamegeek.com/boardgame/1042/dragons-gold',
    description: 'A real-time negotiation game where players send teams of dragon hunters to slay dragons. After each kill, participants have just 60 seconds to negotiate how to split the treasure.',
    review: null
  },
  {
    title: 'Lifeboats', rating: null, genre: 'Pure Negotiation',
    color: '#2471A3', image: 'images/lifeboats.jpg', boxInches: [12, 9, 2],
    bgg: 'https://boardgamegeek.com/boardgame/249/lifeboats',
    description: 'A pure negotiation game where players guide six lifeboats toward islands after a boating accident. Players vote to decide who gets thrown to the sharks — alliances and betrayals are the core.',
    review: null
  },
  {
    title: 'For Sale', rating: null, genre: 'Auction',
    color: '#16A085', image: 'images/for-sale.jpg', boxInches: [8.5, 6.25, 2],
    bgg: 'https://boardgamegeek.com/boardgame/172/for-sale',
    description: 'A fast-paced real estate auction game played in two phases — first bid for properties ranging from a cardboard box to a mansion, then sell them for the biggest checks. Quick to learn, quick to play.',
    review: null
  },
  {
    title: 'Kahuna', rating: null, genre: 'Area Control',
    color: '#0097A7', image: 'images/kahuna.jpg', boxInches: [7.9, 7.9, 1.8],
    bgg: 'https://boardgamegeek.com/boardgame/394/kahuna',
    description: 'A two-player area control game set among a chain of twelve tropical islands. Players place bridge cards to connect islands, competing for majority control across three scoring rounds.',
    review: null
  },
  {
    title: 'Modern Art', rating: null, genre: 'Auction',
    color: '#C2185B', image: 'images/modern-art.png', boxInches: [10, 9.92, 2.52],
    bgg: 'https://boardgamegeek.com/boardgame/118/modern-art',
    description: 'Players take on the roles of art dealers buying and selling paintings through five different auction types. The value of each artist\'s work rises and falls based purely on how much attention players give them.',
    review: null
  },
  {
    title: 'Vegas Showdown', rating: null, genre: 'Auction & Tile Placement',
    color: '#FF6F00', image: 'images/vegas-showdown.jpg', boxInches: [10.5, 10.5, 3.25],
    bgg: 'https://boardgamegeek.com/boardgame/15364/vegas-showdown',
    description: 'An auction game where players bid on rooms and attractions to build the ultimate Las Vegas casino resort. Balance your revenue, population, and fame to create the most prestigious establishment.',
    review: null
  },
  {
    title: 'Ascension', rating: null, genre: 'Deck Building',
    color: '#4527A0', image: 'images/ascension.jpg', boxInches: [12.8, 7.85, 2.64],
    bgg: 'https://boardgamegeek.com/boardgame/69789/ascension-deckbuilding-game',
    description: 'A fast-paced deck-building game where players acquire heroes and constructs from a central row of six cards, using runes to recruit and power to defeat monsters in a battle for honor.',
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
