import * as THREE from 'three';

/**
 * ShelfScene — Full-screen 6×6 Kallax shelf with mouse-pan, zoom,
 * and pull-out animation. Click a game to pop it out.
 */
export class ShelfScene {
  constructor(canvas, games) {
    this.canvas = canvas;
    this.games = games;
    this.onGameSelect = null;   // callback(gameIndex)
    this.onGameDeselect = null; // callback()

    this._selectedIndex = -1;
    this._hoveredIndex = -1;
    this._animating = false;

    // 6×6 square shelf
    this.COLS = 6;
    this.ROWS = 6;
    this.CUBBY = 46;
    this.WOOD_T = 4;
    this.SHELF_DEPTH = 38;
    this.SHELF_W = this.COLS * this.CUBBY + (this.COLS + 1) * this.WOOD_T;
    this.SHELF_H = this.ROWS * this.CUBBY + (this.ROWS + 1) * this.WOOD_T;

    // Scene
    this.scene = new THREE.Scene();

    // Camera — zoom out enough to see the full shelf
    const aspect = window.innerWidth / window.innerHeight;
    const fov = 40;
    const halfFovRad = (fov / 2) * Math.PI / 180;
    const margin = 1.15; // 15% padding around shelf
    const zForHeight = (this.SHELF_H / 2 * margin) / Math.tan(halfFovRad);
    const zForWidth = (this.SHELF_W / 2 * margin) / (Math.tan(halfFovRad) * aspect);
    this._baseCamZ = Math.max(zForHeight, zForWidth);

    this.camera = new THREE.PerspectiveCamera(fov, aspect, 1, 2000);
    this.camera.position.set(0, 0, this._baseCamZ);
    this.camera.lookAt(0, 0, 0);

    // Pan & zoom state
    this._panTarget = new THREE.Vector2(0, 0);
    this._panCurrent = new THREE.Vector2(0, 0);
    this._panRangeX = this.SHELF_W * 0.45;
    this._panRangeY = this.SHELF_H * 0.45;
    this._zoomTarget = this._baseCamZ;
    this._zoomCurrent = this._baseCamZ;
    this._zoomMin = 150;
    this._zoomMax = this._baseCamZ * 1.3;
    this._pinchStartDist = 0;
    this._pinchStartZoom = 0;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Lighting
    this._setupLighting();

    // Shelf
    this.shelfGroup = new THREE.Group();
    this.scene.add(this.shelfGroup);
    this.boxMeshes = [];
    this._boxOrigPos = [];
    this._boxWidths = [];
    this._createShelf();
    this._createGameBoxes();

    // Raycaster
    this._raycaster = new THREE.Raycaster();
    this._mouse = new THREE.Vector2();
    this._mouseDownPos = new THREE.Vector2();
    this._mouseDownTime = 0;

    // Events
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onResize = this._onResize.bind(this);
    this._animate = this._animate.bind(this);

    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('wheel', this._onWheel, { passive: false });
    canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('resize', this._onResize);

    this._running = true;
    requestAnimationFrame(this._animate);
  }

  // ---- Lighting ----

  _setupLighting() {
    this.scene.add(new THREE.AmbientLight(0xfff0e0, 0.6));

    const key = new THREE.DirectionalLight(0xfff5e6, 1.1);
    key.position.set(80, 200, 350);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 50;
    key.shadow.camera.far = 800;
    key.shadow.camera.left = -250;
    key.shadow.camera.right = 250;
    key.shadow.camera.top = 250;
    key.shadow.camera.bottom = -250;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xffe8c0, 0.35);
    fill.position.set(-120, -80, 200);
    this.scene.add(fill);

    const rim = new THREE.PointLight(0xd4a843, 0.5, 800);
    rim.position.set(0, 80, -200);
    this.scene.add(rim);
  }

  // ---- Shelf ----

  _createShelf() {
    const woodMat = new THREE.MeshPhysicalMaterial({
      color: 0x8B5E3C, roughness: 0.75, metalness: 0.0,
    });

    const W = this.SHELF_W;
    const H = this.SHELF_H;
    const D = this.SHELF_DEPTH;
    const T = this.WOOD_T;

    // Back panel
    const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), woodMat);
    back.position.z = -D / 2 - T / 2;
    back.receiveShadow = true;
    this.shelfGroup.add(back);

    // Horizontal shelves
    const hGeom = new THREE.BoxGeometry(W, T, D);
    for (let r = 0; r <= this.ROWS; r++) {
      const y = H / 2 - r * (this.CUBBY + T) - T / 2;
      const shelf = new THREE.Mesh(hGeom, woodMat);
      shelf.position.y = y;
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      this.shelfGroup.add(shelf);
    }

    // Vertical dividers
    const vGeom = new THREE.BoxGeometry(T, this.CUBBY, D);
    for (let r = 0; r < this.ROWS; r++) {
      const rowY = H / 2 - T - r * (this.CUBBY + T) - this.CUBBY / 2;
      for (let c = 0; c <= this.COLS; c++) {
        const x = -W / 2 + c * (this.CUBBY + T) + T / 2;
        const div = new THREE.Mesh(vGeom, woodMat);
        div.position.set(x, rowY, 0);
        div.castShadow = true;
        div.receiveShadow = true;
        this.shelfGroup.add(div);
      }
    }
  }

  // ---- Game boxes ----

  _createGameBoxes() {
    const textureLoader = new THREE.TextureLoader();
    const W = this.SHELF_W;
    const H = this.SHELF_H;
    const T = this.WOOD_T;
    const maxCubby = this.CUBBY - 4;

    // Games that lie flat (not upright)
    const flatTitles = new Set(['Chinatown', 'Genoa', 'Ascension', 'For Sale', 'Izayoi']);

    // Global scale K: largest box dimension fits maxCubby
    let maxDim = 0;
    for (const game of this.games) {
      if (!game.boxInches) continue;
      const [bw, bh] = game.boxInches;
      maxDim = Math.max(maxDim, bw, bh);
    }
    const K = maxDim > 0 ? maxCubby / maxDim : 1;

    for (let i = 0; i < this.games.length; i++) {
      const game = this.games[i];
      const row = Math.floor(i / this.COLS);
      const col = i % this.COLS;
      const isFlat = flatTitles.has(game.title);

      let boxW, boxH, boxD;

      if (game.boxInches) {
        const [bw, bh, bd] = game.boxInches;
        if (isFlat) {
          // Flat: keep original orientation
          boxW = bw * K;
          boxH = bh * K;
        } else {
          // Upright: shorter edge horizontal, taller edge vertical
          boxW = Math.min(bw, bh) * K;
          boxH = Math.max(bw, bh) * K;
        }
        boxD = Math.max(bd * K, 4);
      } else {
        boxW = maxCubby;
        boxH = maxCubby;
        boxD = 14;
      }

      const geometry = new THREE.BoxGeometry(boxW, boxH, boxD);
      const gameColor = new THREE.Color(game.color);

      const coverMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, roughness: 0.35, metalness: 0.0,
      });
      textureLoader.load(game.image, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        coverMat.map = tex;
        coverMat.needsUpdate = true;
      });

      const sideMat = new THREE.MeshPhysicalMaterial({ color: gameColor, roughness: 0.5, metalness: 0.05 });
      const edgeMat = new THREE.MeshPhysicalMaterial({ color: gameColor.clone().multiplyScalar(0.7), roughness: 0.65 });
      const backMat = new THREE.MeshPhysicalMaterial({ color: gameColor.clone().multiplyScalar(0.85), roughness: 0.5 });

      const materials = [sideMat, sideMat, edgeMat, edgeMat, coverMat, backMat];

      const mesh = new THREE.Mesh(geometry, materials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Center horizontally in cubby, rest on cubby bottom
      const x = -W / 2 + T + col * (this.CUBBY + T) + this.CUBBY / 2;
      const cubbyBottom = H / 2 - T - row * (this.CUBBY + T) - this.CUBBY;
      const y = cubbyBottom + boxH / 2;

      mesh.position.set(x, y, 0);
      mesh.userData = { gameIndex: i };
      this.boxMeshes.push(mesh);
      this._boxOrigPos.push(mesh.position.clone());
      this._boxWidths.push(boxW);
      this.shelfGroup.add(mesh);
    }
  }

  // ---- Pull out / push back ----

  pullOut(idx, onDone) {
    if (this._animating || idx < 0 || idx >= this.boxMeshes.length) return;
    this._animating = true;

    const mesh = this.boxMeshes[idx];
    const orig = this._boxOrigPos[idx];
    // Target: center of camera view, pushed forward
    const targetX = this._panCurrent.x * this._panRangeX;
    const targetY = this._panCurrent.y * this._panRangeY;
    const targetZ = this._zoomCurrent * 0.55;
    const targetScale = 2.5;
    const startX = orig.x, startY = orig.y, startZ = orig.z;
    const dur = 200;
    const t0 = performance.now();

    const tick = () => {
      const t = Math.min((performance.now() - t0) / dur, 1);
      const e = 1 - Math.pow(1 - t, 3);
      mesh.position.x = startX + (targetX - startX) * e;
      mesh.position.y = startY + (targetY - startY) * e;
      mesh.position.z = startZ + (targetZ - startZ) * e;
      const s = 1 + (targetScale - 1) * e;
      mesh.scale.set(s, s, s);
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        this._animating = false;
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(tick);
  }

  pushBack(idx, onDone) {
    if (this._animating || idx < 0 || idx >= this.boxMeshes.length) return;
    this._animating = true;

    const mesh = this.boxMeshes[idx];
    const orig = this._boxOrigPos[idx];
    const startX = mesh.position.x, startY = mesh.position.y, startZ = mesh.position.z;
    const startScale = mesh.scale.x;
    const dur = 150;
    const t0 = performance.now();

    const tick = () => {
      const t = Math.min((performance.now() - t0) / dur, 1);
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      mesh.position.x = startX + (orig.x - startX) * e;
      mesh.position.y = startY + (orig.y - startY) * e;
      mesh.position.z = startZ + (orig.z - startZ) * e;
      const s = startScale + (1 - startScale) * e;
      mesh.scale.set(s, s, s);
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        mesh.position.copy(orig);
        mesh.scale.set(1, 1, 1);
        this._animating = false;
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(tick);
  }

  /** Get the screen-space position of a box's right edge (for overlay placement). */
  getBoxScreenPos(idx) {
    const mesh = this.boxMeshes[idx];
    if (!mesh) return null;

    // World position of box's right edge
    const worldPos = new THREE.Vector3();
    mesh.getWorldPosition(worldPos);
    worldPos.x += (this._boxWidths[idx] || (this.CUBBY - 4)) / 2 + 8; // right edge + gap

    // Project to NDC
    const ndc = worldPos.clone().project(this.camera);

    // Convert to screen pixels
    return {
      x: (ndc.x * 0.5 + 0.5) * window.innerWidth,
      y: (-ndc.y * 0.5 + 0.5) * window.innerHeight,
    };
  }

  // ---- Interaction ----

  _onPointerDown(e) {
    this._mouseDownPos.set(e.clientX, e.clientY);
    this._mouseDownTime = performance.now();
    if (e.pointerType === 'touch') {
      this._touchDragging = true;
      this._lastTouchPos = { x: e.clientX, y: e.clientY };
    }
  }

  _onPointerUp(e) {
    const dx = e.clientX - this._mouseDownPos.x;
    const dy = e.clientY - this._mouseDownPos.y;
    const dist = dx * dx + dy * dy;
    const elapsed = performance.now() - this._mouseDownTime;
    this._touchDragging = false;

    if (dist > 64 || elapsed > 400) return;
    if (this._animating) return;

    const rect = this.canvas.getBoundingClientRect();
    this._mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this._raycaster.setFromCamera(this._mouse, this.camera);
    const hits = this._raycaster.intersectObjects(this.boxMeshes, false);

    if (hits.length > 0) {
      const idx = hits[0].object.userData.gameIndex;

      if (idx === this._selectedIndex) {
        // Deselect — push back
        const prev = this._selectedIndex;
        this._selectedIndex = -1;
        this._setBoxEmissive(prev, 0x000000);
        if (this.onGameDeselect) this.onGameDeselect();
        this.pushBack(prev);
      } else {
        // If another is out, push it back first
        const selectNew = () => {
          this._selectedIndex = idx;
          this._setBoxEmissive(idx, 0x443311);
          if (this.onGameSelect) this.onGameSelect(idx);
          this.pullOut(idx);
        };

        if (this._selectedIndex >= 0) {
          const prev = this._selectedIndex;
          this._selectedIndex = -1;
          this._setBoxEmissive(prev, 0x000000);
          if (this.onGameDeselect) this.onGameDeselect();
          this.pushBack(prev, selectNew);
        } else {
          selectNew();
        }
      }
    } else if (this._selectedIndex >= 0) {
      // Clicked empty space — deselect
      const prev = this._selectedIndex;
      this._selectedIndex = -1;
      this._setBoxEmissive(prev, 0x000000);
      if (this.onGameDeselect) this.onGameDeselect();
      this.pushBack(prev);
    }
  }

  _onPointerMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this._mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (e.pointerType === 'touch') {
      if (this._touchDragging && this._lastTouchPos) {
        const dx = (e.clientX - this._lastTouchPos.x) / rect.width * 2;
        const dy = -(e.clientY - this._lastTouchPos.y) / rect.height * 2;
        this._panTarget.x = THREE.MathUtils.clamp(this._panTarget.x - dx, -1, 1);
        this._panTarget.y = THREE.MathUtils.clamp(this._panTarget.y - dy, -1, 1);
        this._lastTouchPos = { x: e.clientX, y: e.clientY };
      }
    } else {
      this._panTarget.set(this._mouse.x, this._mouse.y);

      // Hover
      this._raycaster.setFromCamera(this._mouse, this.camera);
      const hits = this._raycaster.intersectObjects(this.boxMeshes, false);
      let newHovered = -1;
      if (hits.length > 0) newHovered = hits[0].object.userData.gameIndex;

      if (newHovered !== this._hoveredIndex) {
        if (this._hoveredIndex >= 0 && this._hoveredIndex !== this._selectedIndex) {
          this._setBoxEmissive(this._hoveredIndex, 0x000000);
        }
        if (newHovered >= 0 && newHovered !== this._selectedIndex) {
          this._setBoxEmissive(newHovered, 0x221100);
        }
        this._hoveredIndex = newHovered;
        this.canvas.style.cursor = newHovered >= 0 ? 'pointer' : 'default';
      }
    }
  }

  _onWheel(e) {
    e.preventDefault();
    this._zoomTarget += e.deltaY * 0.3;
    this._zoomTarget = THREE.MathUtils.clamp(this._zoomTarget, this._zoomMin, this._zoomMax);
  }

  _onTouchStart(e) {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      this._pinchStartDist = Math.sqrt(dx * dx + dy * dy);
      this._pinchStartZoom = this._zoomTarget;
    }
  }

  _onTouchMove(e) {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const scale = this._pinchStartDist / dist;
      this._zoomTarget = THREE.MathUtils.clamp(
        this._pinchStartZoom * scale, this._zoomMin, this._zoomMax
      );
    }
  }

  _setBoxEmissive(idx, color) {
    const mesh = this.boxMeshes[idx];
    if (!mesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) m.emissive = new THREE.Color(color);
  }

  // ---- Resize ----

  _onResize() {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    // Recalculate base zoom so full shelf stays visible
    const halfFovRad = (this.camera.fov / 2) * Math.PI / 180;
    const margin = 1.15;
    const zH = (this.SHELF_H / 2 * margin) / Math.tan(halfFovRad);
    const zW = (this.SHELF_W / 2 * margin) / (Math.tan(halfFovRad) * aspect);
    this._baseCamZ = Math.max(zH, zW);
    this._zoomMax = this._baseCamZ * 1.3;
    this._zoomTarget = THREE.MathUtils.clamp(this._zoomTarget, this._zoomMin, this._zoomMax);
  }

  // ---- Render loop ----

  _animate() {
    if (!this._running) return;
    requestAnimationFrame(this._animate);

    const lerp = 0.07;
    this._panCurrent.x += (this._panTarget.x - this._panCurrent.x) * lerp;
    this._panCurrent.y += (this._panTarget.y - this._panCurrent.y) * lerp;
    this._zoomCurrent += (this._zoomTarget - this._zoomCurrent) * lerp;

    const cx = this._panCurrent.x * this._panRangeX;
    const cy = this._panCurrent.y * this._panRangeY;
    this.camera.position.set(cx, cy, this._zoomCurrent);
    this.camera.lookAt(cx, cy, 0);

    this.renderer.render(this.scene, this.camera);
  }

  // ---- Cleanup ----

  destroy() {
    this._running = false;
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('touchstart', this._onTouchStart);
    this.canvas.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat.map) mat.map.dispose();
          mat.dispose();
        }
      }
    });
  }
}
