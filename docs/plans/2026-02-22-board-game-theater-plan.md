# Board Game Theater Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a single-page board game showcase styled as a classic theater, with Three.js cloth-physics curtain reveals.

**Architecture:** Plain HTML/CSS/JS site. A Three.js canvas overlays the stage area, rendering two cloth-simulation curtain panels that part on click to reveal game content underneath. Game data lives in a JS array. Navigation via thumbnails and arrows triggers close-swap-open curtain transitions.

**Tech Stack:** HTML5, CSS3, vanilla JS (ES modules), Three.js r183 via CDN (import map)

---

### Task 1: Project Scaffolding & HTML Structure

**Files:**
- Create: `index.html`
- Create: `css/style.css` (empty placeholder)
- Create: `js/main.js` (empty placeholder)
- Create: `js/curtain.js` (empty placeholder)

**Step 1: Create directory structure**

```bash
mkdir -p css js textures images
```

**Step 2: Create index.html**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Noel's Board Game Theater</title>
  <link rel="stylesheet" href="css/style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.172.0/examples/jsm/"
    }
  }
  </script>
</head>
<body>
  <header class="theater-header">
    <h1>Noel's Board Game Theater</h1>
  </header>

  <main class="theater">
    <button class="nav-arrow nav-arrow--left" aria-label="Previous game">&#9664;</button>

    <div class="stage-wrapper">
      <div class="stage">
        <div class="stage-content" id="stage-content">
          <!-- Game content injected by JS -->
        </div>
        <canvas id="curtain-canvas"></canvas>
        <div class="stage-prompt" id="stage-prompt">Click to Reveal</div>
      </div>
    </div>

    <button class="nav-arrow nav-arrow--right" aria-label="Next game">&#9654;</button>
  </main>

  <nav class="thumbnail-strip" id="thumbnail-strip">
    <!-- Thumbnails injected by JS -->
  </nav>

  <script type="module" src="js/main.js"></script>
</body>
</html>
```

**Step 3: Create empty CSS and JS files**

Create `css/style.css`, `js/main.js`, and `js/curtain.js` as empty files.

**Step 4: Verify**

Open `index.html` in a browser. You should see the header text "Noel's Board Game Theater", the nav arrows, and an empty stage area. No styling yet.

**Step 5: Commit**

```bash
git add index.html css/style.css js/main.js js/curtain.js
git commit -m "feat: scaffold project with HTML structure and Three.js import map"
```

---

### Task 2: Theater CSS Styling

**Files:**
- Modify: `css/style.css`

**Step 1: Write base reset and theater background**

```css
*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  overflow-x: hidden;
}

body {
  background: #1a0a0a;
  color: #f5e6c8;
  font-family: 'Crimson Text', Georgia, serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
}
```

**Step 2: Write header styles**

```css
.theater-header {
  text-align: center;
  padding: 1.5rem 1rem 1rem;
  width: 100%;
}

.theater-header h1 {
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 900;
  font-size: clamp(1.8rem, 4vw, 3rem);
  color: #d4a843;
  text-shadow:
    0 0 20px rgba(212, 168, 67, 0.4),
    0 0 40px rgba(212, 168, 67, 0.2);
  letter-spacing: 0.05em;
}
```

**Step 3: Write stage and proscenium arch styles**

```css
.theater {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  width: 100%;
  max-width: 1000px;
  padding: 0 1rem;
  flex: 1;
}

.stage-wrapper {
  width: 100%;
  max-width: 750px;
  border: 6px solid #8B6914;
  border-radius: 12px 12px 4px 4px;
  box-shadow:
    inset 0 0 30px rgba(0, 0, 0, 0.5),
    0 0 20px rgba(139, 105, 20, 0.3),
    0 4px 20px rgba(0, 0, 0, 0.6);
  background: linear-gradient(
    to bottom,
    #2a1a0a 0%,
    #1a0f05 100%
  );
  overflow: hidden;
}

.stage {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  background:
    linear-gradient(
      to bottom,
      transparent 85%,
      rgba(90, 60, 30, 0.3) 85%,
      rgba(90, 60, 30, 0.5) 100%
    );
  overflow: hidden;
}

#curtain-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
  cursor: pointer;
}

.stage-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  opacity: 0;
  transition: opacity 0.5s ease;
  z-index: 5;
}

.stage-content.revealed {
  opacity: 1;
}

.stage-prompt {
  position: absolute;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 1.1rem;
  color: #d4a843;
  z-index: 15;
  pointer-events: none;
  animation: pulse 2s ease-in-out infinite;
  text-shadow: 0 0 10px rgba(212, 168, 67, 0.5);
}

.stage-prompt.hidden {
  display: none;
}

@keyframes pulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}
```

**Step 4: Write spotlight overlay**

```css
.stage::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(
    ellipse at 50% 30%,
    rgba(255, 240, 200, 0.08) 0%,
    transparent 60%
  );
  z-index: 4;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.8s ease;
}

.stage.spotlight-on::before {
  opacity: 1;
}
```

**Step 5: Write navigation arrow styles**

```css
.nav-arrow {
  background: none;
  border: 2px solid #8B6914;
  color: #d4a843;
  font-size: 1.5rem;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.nav-arrow:hover {
  background: rgba(139, 105, 20, 0.2);
  box-shadow: 0 0 12px rgba(212, 168, 67, 0.3);
}

.nav-arrow:active {
  transform: scale(0.95);
}
```

**Step 6: Write thumbnail strip styles**

```css
.thumbnail-strip {
  display: flex;
  gap: 0.75rem;
  padding: 1.25rem 1rem;
  justify-content: center;
  flex-wrap: wrap;
  max-width: 1000px;
}

.thumbnail {
  background: rgba(40, 25, 15, 0.8);
  border: 2px solid #5a3a1a;
  border-radius: 8px;
  padding: 0.5rem 0.9rem;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
  min-width: 100px;
}

.thumbnail:hover {
  border-color: #8B6914;
  background: rgba(60, 40, 20, 0.8);
}

.thumbnail.active {
  border-color: #d4a843;
  box-shadow: 0 0 12px rgba(212, 168, 67, 0.3);
  background: rgba(80, 50, 25, 0.8);
}

.thumbnail-title {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 0.8rem;
  color: #f5e6c8;
  margin-bottom: 0.25rem;
}

.thumbnail-stars {
  font-size: 0.7rem;
  color: #d4a843;
}
```

**Step 7: Write game content styles**

```css
.game-image-placeholder {
  width: 140px;
  height: 140px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  margin-bottom: 0.75rem;
  border: 3px solid rgba(212, 168, 67, 0.3);
}

.game-title {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(1.4rem, 3vw, 2rem);
  color: #d4a843;
  margin-bottom: 0.4rem;
  text-align: center;
}

.game-stars {
  font-size: 1.4rem;
  margin-bottom: 0.4rem;
  color: #d4a843;
}

.game-genre {
  display: inline-block;
  background: rgba(139, 105, 20, 0.25);
  border: 1px solid rgba(139, 105, 20, 0.5);
  border-radius: 20px;
  padding: 0.2rem 0.75rem;
  font-size: 0.8rem;
  color: #d4a843;
  margin-bottom: 0.6rem;
}

.game-review {
  max-width: 480px;
  text-align: center;
  font-size: 1rem;
  line-height: 1.6;
  color: #e8d5b0;
  font-style: italic;
}
```

**Step 8: CSS fallback for no WebGL**

```css
.curtain-fallback {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  background: #6b0000;
  z-index: 10;
  transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.curtain-fallback--left {
  left: 0;
  transform-origin: left center;
}

.curtain-fallback--right {
  right: 0;
  transform-origin: right center;
}

.curtain-fallback.open.curtain-fallback--left {
  transform: translateX(-100%);
}

.curtain-fallback.open.curtain-fallback--right {
  transform: translateX(100%);
}
```

**Step 9: Verify**

Open `index.html` in a browser. You should see a dark theater background, gold header, a bordered stage area with correct aspect ratio, nav arrows, and an empty thumbnail strip area. The stage should have a subtle gradient for the wood floor.

**Step 10: Commit**

```bash
git add css/style.css
git commit -m "feat: add complete theater CSS styling"
```

---

### Task 3: Game Data & Thumbnail Navigation

**Files:**
- Modify: `js/main.js`

**Step 1: Write game data and star rendering utility**

```js
// js/main.js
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
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) {
      stars += '★';
    } else if (rating >= i - 0.5) {
      stars += '⯪';
    } else {
      stars += '☆';
    }
  }
  return stars;
}
```

**Step 2: Write thumbnail rendering and game content rendering**

Append to `js/main.js`:

```js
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
```

**Step 3: Write navigation logic**

Append to `js/main.js`:

```js
function selectGame(index) {
  if (index === currentIndex && !curtainOpen) return;
  if (animating) return;

  if (curtainOpen) {
    // Close curtain, swap content, reopen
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
    // CSS fallback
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

// Click stage to reveal
document.getElementById('curtain-canvas').addEventListener('click', () => {
  if (animating) return;
  if (!curtainOpen) {
    animating = true;
    openCurtain(() => { animating = false; });
  }
});

// Arrow navigation
leftArrow.addEventListener('click', () => {
  const newIndex = (currentIndex - 1 + games.length) % games.length;
  selectGame(newIndex);
});

rightArrow.addEventListener('click', () => {
  const newIndex = (currentIndex + 1) % games.length;
  selectGame(newIndex);
});
```

**Step 4: Write initialization**

Append to `js/main.js`:

```js
function init() {
  renderGameContent(currentIndex);
  renderThumbnails();

  // Try to initialize Three.js curtain
  const canvas = document.getElementById('curtain-canvas');
  try {
    curtainScene = new CurtainScene(canvas);
  } catch (e) {
    console.warn('WebGL not available, using CSS fallback', e);
    canvas.style.display = 'none';
    // Insert CSS fallback curtains
    const left = document.createElement('div');
    left.className = 'curtain-fallback curtain-fallback--left';
    const right = document.createElement('div');
    right.className = 'curtain-fallback curtain-fallback--right';
    stage.appendChild(left);
    stage.appendChild(right);
  }
}

init();
```

**Step 5: Verify**

Open in browser. You should see thumbnails below the stage with game titles and star ratings. Clicking a thumbnail should update the active highlight. The stage content won't be visible yet (curtain not implemented), but inspect the DOM to confirm game content HTML is being generated.

**Step 6: Commit**

```bash
git add js/main.js
git commit -m "feat: add game data, thumbnails, and navigation logic"
```

---

### Task 4: Three.js Cloth Simulation Engine

**Files:**
- Modify: `js/curtain.js`

This is the core physics engine — the Particle class, constraint solver, and Cloth class.

**Step 1: Write the Particle class and constants**

```js
// js/curtain.js
import * as THREE from 'three';

// Physics constants
const DAMPING = 0.03;
const DRAG = 1 - DAMPING;
const MASS = 0.1;
const GRAVITY = 981 * 1.4;
const gravity = new THREE.Vector3(0, -GRAVITY, 0).multiplyScalar(MASS);
const TIMESTEP = 18 / 1000;
const TIMESTEP_SQ = TIMESTEP * TIMESTEP;

class Particle {
  constructor(x, y, z, mass) {
    this.position = new THREE.Vector3(x, y, z);
    this.previous = new THREE.Vector3(x, y, z);
    this.original = new THREE.Vector3(x, y, z);
    this.acceleration = new THREE.Vector3(0, 0, 0);
    this.mass = mass;
    this.invMass = 1 / mass;
    this._tmp = new THREE.Vector3();
    this._tmp2 = new THREE.Vector3();
  }

  addForce(force) {
    this.acceleration.add(
      this._tmp2.copy(force).multiplyScalar(this.invMass)
    );
  }

  integrate(timeSq) {
    const newPos = this._tmp.subVectors(this.position, this.previous);
    newPos.multiplyScalar(DRAG).add(this.position);
    newPos.add(this.acceleration.multiplyScalar(timeSq));

    this._tmp = this.previous;
    this.previous = this.position;
    this.position = newPos;

    this.acceleration.set(0, 0, 0);
  }
}
```

**Step 2: Write the constraint solver and Cloth class**

Append to `js/curtain.js`:

```js
const _diff = new THREE.Vector3();

function satisfyConstraint(p1, p2, distance) {
  _diff.subVectors(p2.position, p1.position);
  const currentDist = _diff.length();
  if (currentDist === 0) return;
  const correction = _diff.multiplyScalar(1 - distance / currentDist);
  const half = correction.multiplyScalar(0.5);
  p1.position.add(half);
  p2.position.sub(half);
}

class Cloth {
  constructor(segsW, segsH, width, height) {
    this.w = segsW;
    this.h = segsH;
    this.particles = [];
    this.constraints = [];
    this.pinnedIndices = [];

    const restW = width / segsW;
    const restH = height / segsH;
    this.restDistance = Math.min(restW, restH);

    // Create particles
    for (let v = 0; v <= segsH; v++) {
      for (let u = 0; u <= segsW; u++) {
        const x = (u / segsW - 0.5) * width;
        const y = -(v / segsH) * height;  // hang downward
        this.particles.push(new Particle(x, y, 0, MASS));
      }
    }

    // Create structural constraints
    for (let v = 0; v < segsH; v++) {
      for (let u = 0; u < segsW; u++) {
        // Horizontal
        this.constraints.push([this.particle(u, v), this.particle(u + 1, v), restW]);
        // Vertical
        this.constraints.push([this.particle(u, v), this.particle(u, v + 1), restH]);
      }
    }
    // Right edge vertical
    for (let v = 0; v < segsH; v++) {
      this.constraints.push([this.particle(segsW, v), this.particle(segsW, v + 1), restH]);
    }
    // Bottom edge horizontal
    for (let v = segsH, u = 0; u < segsW; u++) {
      this.constraints.push([this.particle(u, v), this.particle(u + 1, v), restW]);
    }

    // Pin top row by default
    for (let u = 0; u <= segsW; u++) {
      this.pinnedIndices.push(this.index(u, 0));
    }
  }

  index(u, v) {
    return u + v * (this.w + 1);
  }

  particle(u, v) {
    return this.particles[this.index(u, v)];
  }

  simulate() {
    // Apply gravity
    for (const p of this.particles) {
      p.addForce(gravity);
      p.integrate(TIMESTEP_SQ);
    }

    // Satisfy constraints (3 iterations for stability)
    for (let iter = 0; iter < 3; iter++) {
      for (const c of this.constraints) {
        satisfyConstraint(c[0], c[1], c[2]);
      }
    }

    // Enforce pins
    for (const idx of this.pinnedIndices) {
      const p = this.particles[idx];
      p.position.copy(p.original);
      p.previous.copy(p.original);
    }
  }

  updateGeometry(geometry) {
    const posAttr = geometry.attributes.position;
    for (let i = 0; i < this.particles.length; i++) {
      const pos = this.particles[i].position;
      posAttr.setXYZ(i, pos.x, pos.y, pos.z);
    }
    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();
  }
}
```

**Step 3: Verify (no visual test yet, just ensure no import errors)**

Temporarily add to the end of `curtain.js`:
```js
export { Cloth, Particle };
```

In browser console, check that `js/curtain.js` loads without errors (no red in console).

**Step 4: Commit**

```bash
git add js/curtain.js
git commit -m "feat: add cloth physics engine with Verlet integration"
```

---

### Task 5: Three.js Curtain Scene & Rendering

**Files:**
- Modify: `js/curtain.js`

**Step 1: Write the CurtainScene class**

Replace the temporary export at the end of `curtain.js` with:

```js
export class CurtainScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.isOpen = false;
    this._animating = false;
    this._onComplete = null;
    this._openAmount = 0;   // 0 = closed, 1 = open
    this._targetOpen = 0;

    const rect = canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    // Scene
    this.scene = new THREE.Scene();

    // Camera — orthographic to match flat stage
    const aspect = this.width / this.height;
    const viewHeight = 300;
    const viewWidth = viewHeight * aspect;
    this.camera = new THREE.OrthographicCamera(
      -viewWidth / 2, viewWidth / 2,
      0, -viewHeight,
      0.1, 1000
    );
    this.camera.position.z = 200;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lighting
    const ambient = new THREE.AmbientLight(0xfff0e0, 0.6);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xfff5e6, 0.8);
    dirLight.position.set(0, 100, 200);
    this.scene.add(dirLight);

    // Curtain material — velvet sheen
    this.material = new THREE.MeshPhysicalMaterial({
      color: 0x8B0000,
      roughness: 1.0,
      metalness: 0.0,
      sheen: 1.0,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color(0xCC2222),
      side: THREE.DoubleSide,
    });

    // Create two curtain panels
    const panelW = viewWidth / 2 + 10;  // slight overlap when closed
    const panelH = viewHeight;
    const segs = 15;

    this.leftCloth = new Cloth(segs, segs, panelW, panelH);
    this.rightCloth = new Cloth(segs, segs, panelW, panelH);

    this.leftGeo = new THREE.PlaneGeometry(panelW, panelH, segs, segs);
    this.rightGeo = new THREE.PlaneGeometry(panelW, panelH, segs, segs);

    this.leftMesh = new THREE.Mesh(this.leftGeo, this.material);
    this.rightMesh = new THREE.Mesh(this.rightGeo, this.material);

    // Position panels: left panel on left half, right on right
    this.leftMesh.position.x = -panelW / 2;
    this.rightMesh.position.x = panelW / 2;

    // Offset cloth particle positions to match mesh positions
    for (const p of this.leftCloth.particles) {
      p.position.x -= panelW / 2;
      p.previous.x -= panelW / 2;
      p.original.x -= panelW / 2;
    }
    for (const p of this.rightCloth.particles) {
      p.position.x += panelW / 2;
      p.previous.x += panelW / 2;
      p.original.x += panelW / 2;
    }

    this.scene.add(this.leftMesh);
    this.scene.add(this.rightMesh);

    this.panelW = panelW;
    this.viewWidth = viewWidth;

    // Initial sync
    this._syncClothToGeometry();
    this.renderer.render(this.scene, this.camera);

    // Start render loop
    this._animate = this._animate.bind(this);
    this._running = true;
    requestAnimationFrame(this._animate);

    // Handle resize
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  _onResize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.renderer.setSize(this.width, this.height);

    const aspect = this.width / this.height;
    const viewHeight = 300;
    const viewWidth = viewHeight * aspect;
    this.camera.left = -viewWidth / 2;
    this.camera.right = viewWidth / 2;
    this.camera.updateProjectionMatrix();
  }

  _animate() {
    if (!this._running) return;
    requestAnimationFrame(this._animate);

    // Animate open amount toward target
    if (this._animating) {
      const speed = 0.025;
      const diff = this._targetOpen - this._openAmount;
      if (Math.abs(diff) < speed) {
        this._openAmount = this._targetOpen;
        this._animating = false;
        if (this._onComplete) {
          const cb = this._onComplete;
          this._onComplete = null;
          cb();
        }
      } else {
        this._openAmount += Math.sign(diff) * speed;
      }
      this._updatePins();
    }

    // Run physics
    this.leftCloth.simulate();
    this.rightCloth.simulate();

    this._syncClothToGeometry();
    this.renderer.render(this.scene, this.camera);
  }

  _updatePins() {
    const offset = this._openAmount * this.panelW * 0.9;

    // Left curtain: pull pins leftward
    for (let u = 0; u <= this.leftCloth.w; u++) {
      const p = this.leftCloth.particle(u, 0);
      const baseX = (u / this.leftCloth.w - 0.5) * this.panelW - this.panelW / 2;
      p.original.x = baseX - offset;
    }

    // Right curtain: pull pins rightward
    for (let u = 0; u <= this.rightCloth.w; u++) {
      const p = this.rightCloth.particle(u, 0);
      const baseX = (u / this.rightCloth.w - 0.5) * this.panelW + this.panelW / 2;
      p.original.x = baseX + offset;
    }
  }

  _syncClothToGeometry() {
    this.leftCloth.updateGeometry(this.leftGeo);
    this.rightCloth.updateGeometry(this.rightGeo);
  }

  open(onComplete) {
    this._targetOpen = 1;
    this._animating = true;
    this._onComplete = onComplete || null;
    this.isOpen = true;
  }

  close(onComplete) {
    this._targetOpen = 0;
    this._animating = true;
    this._onComplete = onComplete || null;
    this.isOpen = false;
  }

  destroy() {
    this._running = false;
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    this.leftGeo.dispose();
    this.rightGeo.dispose();
    this.material.dispose();
  }
}
```

**Step 2: Verify**

Open in browser. You should see two dark red cloth panels covering the stage. Clicking the stage should cause them to part open with cloth physics — the fabric should bunch and fold as pins are pulled outward. Clicking a different thumbnail should close then reopen the curtain.

**Step 3: Commit**

```bash
git add js/curtain.js
git commit -m "feat: add Three.js curtain scene with cloth physics and open/close animation"
```

---

### Task 6: Polish & Final Verification

**Files:**
- Possibly tweak: `css/style.css`, `js/main.js`, `js/curtain.js`

**Step 1: Test all interactions end-to-end**

Verify in browser:
- [ ] Page loads with curtain closed, first game (Chinatown) selected in thumbnails
- [ ] Clicking the stage opens curtain with cloth physics, reveals game content
- [ ] "Click to Reveal" prompt disappears when curtain opens
- [ ] Spotlight effect activates when curtain is open
- [ ] Clicking a different thumbnail: curtain closes, content swaps, curtain reopens
- [ ] Left/right arrows cycle through games in order (with wrap-around)
- [ ] All 6 games display correctly with right title, rating, genre, review
- [ ] Games are ordered: Chinatown (4) → Fae (4) → Catan (4) → I'm the Boss (4.5) → Zoo Vadis (4.5) → Skull (5)
- [ ] Half-star renders correctly for 4.5 ratings
- [ ] Rapid clicking doesn't break animations (animating guard)
- [ ] Resize window — stage and curtain adapt

**Step 2: Fix any issues found**

Address any visual or functional bugs discovered during testing.

**Step 3: Final commit**

```bash
git add -A
git commit -m "feat: polish and finalize board game theater site"
```

---

## Task Dependency Summary

```
Task 1 (Scaffold) → Task 2 (CSS) → Task 3 (Game Data + Nav) → Task 4 (Cloth Engine) → Task 5 (Curtain Scene) → Task 6 (Polish)
```

Tasks 2 and 3 could be done in parallel, but sequential is simpler for a solo session.
