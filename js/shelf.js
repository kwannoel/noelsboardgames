import * as THREE from 'three';

/**
 * ShelfScene - A Kallax-style wooden game shelf rendered in Three.js.
 *
 * Games stand upright showing their spines. Clicking a spine pulls the box
 * out and flips it to reveal the cover art.
 */
export class ShelfScene {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Array} games - array of game objects with { title, color, image, ... }
   */
  constructor(canvas, games) {
    this.canvas = canvas;
    this.games = games;
    this._visible = false;
    this._running = false;
    this._opacity = 0;
    this._targetOpacity = 0;
    this._fading = false;
    this._fadeCallback = null;
    this.onBoxClick = null; // callback(index)

    // Pull-out animation state
    this._pulledOutIndex = -1;       // which game is currently pulled out (-1 = none)
    this._animating = false;         // is a pull/push animation in progress
    this._animationProgress = 0;     // 0..1
    this._animationDirection = 1;    // 1 = pulling out, -1 = pushing back
    this._animationCallback = null;
    this._pendingPullIndex = -1;     // queue next pull while pushing back

    // Hover state
    this._hoveredIndex = -1;

    const rect = canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    // Scene
    this.scene = new THREE.Scene();

    // Camera - perspective, looking slightly down at the shelf
    const aspect = this.width / this.height;
    this.camera = new THREE.PerspectiveCamera(40, aspect, 1, 2000);
    this.camera.position.set(0, 30, 400);
    this.camera.lookAt(0, -10, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Lighting - warm theater lighting
    const ambient = new THREE.AmbientLight(0xfff0e0, 0.6);
    this.scene.add(ambient);

    // Key light from above-front
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.1);
    keyLight.position.set(50, 200, 300);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 50;
    keyLight.shadow.camera.far = 800;
    keyLight.shadow.camera.left = -350;
    keyLight.shadow.camera.right = 350;
    keyLight.shadow.camera.top = 200;
    keyLight.shadow.camera.bottom = -200;
    this.scene.add(keyLight);

    // Fill light from below-left
    const fillLight = new THREE.DirectionalLight(0xffe8c0, 0.35);
    fillLight.position.set(-100, -50, 200);
    this.scene.add(fillLight);

    // Warm rim light from behind
    const rimLight = new THREE.PointLight(0xd4a843, 0.6, 800);
    rimLight.position.set(0, 80, -150);
    this.scene.add(rimLight);

    // Shelf group holds everything
    this.shelfGroup = new THREE.Group();
    this.scene.add(this.shelfGroup);

    // Game box meshes (for raycasting)
    this.boxMeshes = [];
    // Store original positions for animation
    this._boxOriginalPositions = [];
    this._boxOriginalRotations = [];

    this._raycaster = new THREE.Raycaster();
    this._mouse = new THREE.Vector2();

    // Shelf dimensions
    this.CUBBY_SIZE = 60;
    this.NUM_CUBBIES = 9;
    this.SHELF_DEPTH = 50;
    this.WOOD_THICKNESS = 5;
    this.TOTAL_WIDTH = this.NUM_CUBBIES * this.CUBBY_SIZE + (this.NUM_CUBBIES + 1) * this.WOOD_THICKNESS;

    // Build
    this._createShelf();
    this._createGameBoxes();
    this._createEmptyCubbies();

    // Bind event handlers
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onClick = this._onClick.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onResize = this._onResize.bind(this);
    this._animate = this._animate.bind(this);

    window.addEventListener('resize', this._onResize);
  }

  /**
   * Creates the wooden shelf unit: back panel, top/bottom, and vertical dividers.
   */
  _createShelf() {
    const woodColor = new THREE.Color(0x8B5E3C);
    const woodMaterial = new THREE.MeshPhysicalMaterial({
      color: woodColor,
      roughness: 0.75,
      metalness: 0.0,
      transparent: true,
    });

    // Slightly darker for inner surfaces
    const innerWoodColor = new THREE.Color(0x6B4226);
    const innerWoodMaterial = new THREE.MeshPhysicalMaterial({
      color: innerWoodColor,
      roughness: 0.8,
      metalness: 0.0,
      transparent: true,
    });

    this._shelfMaterials = [woodMaterial, innerWoodMaterial];

    const W = this.TOTAL_WIDTH;
    const H = this.CUBBY_SIZE + 2 * this.WOOD_THICKNESS;
    const D = this.SHELF_DEPTH;
    const T = this.WOOD_THICKNESS;

    // Back panel
    const backGeom = new THREE.BoxGeometry(W, H, T);
    const backMesh = new THREE.Mesh(backGeom, woodMaterial);
    backMesh.position.set(0, 0, -D / 2 - T / 2);
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    this.shelfGroup.add(backMesh);

    // Top panel
    const topGeom = new THREE.BoxGeometry(W, T, D);
    const topMesh = new THREE.Mesh(topGeom, woodMaterial);
    topMesh.position.set(0, H / 2 - T / 2, 0);
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    this.shelfGroup.add(topMesh);

    // Bottom panel
    const bottomMesh = new THREE.Mesh(topGeom, woodMaterial);
    bottomMesh.position.set(0, -H / 2 + T / 2, 0);
    bottomMesh.castShadow = true;
    bottomMesh.receiveShadow = true;
    this.shelfGroup.add(bottomMesh);

    // Vertical dividers (NUM_CUBBIES + 1 dividers)
    const dividerGeom = new THREE.BoxGeometry(T, this.CUBBY_SIZE, D);
    const startX = -W / 2 + T / 2;
    for (let i = 0; i <= this.NUM_CUBBIES; i++) {
      const divider = new THREE.Mesh(dividerGeom, woodMaterial);
      divider.position.set(startX + i * (this.CUBBY_SIZE + T), 0, 0);
      divider.castShadow = true;
      divider.receiveShadow = true;
      this.shelfGroup.add(divider);
    }

    // Center the shelf vertically
    this.shelfGroup.position.y = -10;
  }

  /**
   * Creates game boxes standing upright in their cubbies.
   * The spine (+z face, facing the viewer) shows the game's color with the title.
   * The cover art goes on a side face.
   */
  _createGameBoxes() {
    const textureLoader = new THREE.TextureLoader();

    // Varying thicknesses for natural look
    const thicknesses = [22, 18, 20, 25, 17, 23];

    // Place games in cubbies, leaving some empty
    // Games go in cubbies: 0, 1, 2, 4, 5, 7 (leaving 3, 6, 8 empty)
    this._gameSlots = [0, 1, 2, 4, 5, 7];

    const W = this.TOTAL_WIDTH;
    const startX = -W / 2;

    for (let i = 0; i < this.games.length; i++) {
      const game = this.games[i];
      const cubbyIndex = this._gameSlots[i];
      const thickness = thicknesses[i] || 20;

      // Box dimensions: width = spine thickness, height fits cubby, depth fits cubby
      const boxW = thickness;                          // spine thickness (x-axis)
      const boxH = this.CUBBY_SIZE - 4;               // height with small gap
      const boxD = this.SHELF_DEPTH - 6;              // depth with small gap

      const geometry = new THREE.BoxGeometry(boxW, boxH, boxD);

      // Color materials
      const gameColor = new THREE.Color(game.color);
      const edgeColor = gameColor.clone().multiplyScalar(0.7);

      // Spine material (front face, +z) - game color, we'll add text via canvas
      const spineMaterial = this._createSpineMaterial(game.title, game.color, boxH, boxW);

      // Side material (game color)
      const sideMaterial = new THREE.MeshPhysicalMaterial({
        color: gameColor,
        roughness: 0.5,
        metalness: 0.05,
        transparent: true,
      });

      // Cover art material (+x side = the actual box front cover)
      const coverMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.35,
        metalness: 0.0,
        transparent: true,
      });

      textureLoader.load(game.image, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        coverMaterial.map = texture;
        coverMaterial.needsUpdate = true;
      });

      // Edge material (top/bottom, slightly darker)
      const edgeMaterial = new THREE.MeshPhysicalMaterial({
        color: edgeColor,
        roughness: 0.65,
        metalness: 0.05,
        transparent: true,
      });

      // Back face material
      const backColor = gameColor.clone().multiplyScalar(0.85);
      const backMaterial = new THREE.MeshPhysicalMaterial({
        color: backColor,
        roughness: 0.5,
        metalness: 0.05,
        transparent: true,
      });

      // Face order: +x, -x, +y, -y, +z (spine/front), -z (back)
      const materials = [
        coverMaterial,  // +x right face = box art cover
        sideMaterial,   // -x left face
        edgeMaterial,   // +y top
        edgeMaterial,   // -y bottom
        spineMaterial,  // +z front (spine, facing viewer)
        backMaterial,   // -z back (facing back of shelf)
      ];

      const mesh = new THREE.Mesh(geometry, materials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Position in cubby
      const cubbyLeft = startX + this.WOOD_THICKNESS + cubbyIndex * (this.CUBBY_SIZE + this.WOOD_THICKNESS);
      const cubbyCenter = cubbyLeft + this.CUBBY_SIZE / 2;

      // Slightly offset x within cubby for natural look (not perfectly centered)
      const xOffset = (i % 2 === 0 ? -3 : 3);
      mesh.position.set(
        cubbyCenter + xOffset,
        0,                                  // vertically centered in cubby
        this.SHELF_DEPTH / 2 - boxD / 2 - 1 // pushed to front of cubby
      );

      mesh.userData = { gameIndex: i, cubbyIndex };
      this.boxMeshes.push(mesh);
      this._boxOriginalPositions.push(mesh.position.clone());
      this._boxOriginalRotations.push(mesh.rotation.clone());
      this.shelfGroup.add(mesh);
    }
  }

  /**
   * Creates a canvas-based material for the spine with vertical text.
   */
  _createSpineMaterial(title, color, boxHeight, boxWidth) {
    // Canvas for text on spine
    const canvasW = 128;
    const canvasH = 512;
    const textCanvas = document.createElement('canvas');
    textCanvas.width = canvasW;
    textCanvas.height = canvasH;
    const ctx = textCanvas.getContext('2d');

    // Fill with game color
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Add subtle gradient for depth
    const grad = ctx.createLinearGradient(0, 0, canvasW, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.15)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    grad.addColorStop(1, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Draw text vertically (rotated)
    ctx.save();
    ctx.translate(canvasW / 2, canvasH / 2);
    ctx.rotate(-Math.PI / 2);

    // Text styling
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Calculate font size to fit
    const maxTextWidth = canvasH * 0.85;
    let fontSize = 42;
    ctx.font = `bold ${fontSize}px 'Georgia', serif`;
    while (ctx.measureText(title).width > maxTextWidth && fontSize > 16) {
      fontSize -= 2;
      ctx.font = `bold ${fontSize}px 'Georgia', serif`;
    }

    // Text shadow
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    ctx.fillText(title, 0, 0);

    ctx.restore();

    const texture = new THREE.CanvasTexture(textCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    return new THREE.MeshPhysicalMaterial({
      map: texture,
      roughness: 0.4,
      metalness: 0.0,
      transparent: true,
    });
  }

  /**
   * Creates visual markers for empty cubbies.
   */
  _createEmptyCubbies() {
    const occupiedSlots = new Set(this._gameSlots);
    const W = this.TOTAL_WIDTH;
    const startX = -W / 2;

    const emptyColor = new THREE.Color(0x3a2518);
    const emptyMaterial = new THREE.MeshPhysicalMaterial({
      color: emptyColor,
      roughness: 0.9,
      metalness: 0.0,
      transparent: true,
      opacity: 0.5,
    });

    for (let c = 0; c < this.NUM_CUBBIES; c++) {
      if (occupiedSlots.has(c)) continue;

      // Subtle darker back plane for empty cubbies
      const planeGeom = new THREE.PlaneGeometry(this.CUBBY_SIZE - 4, this.CUBBY_SIZE - 4);
      const cubbyLeft = startX + this.WOOD_THICKNESS + c * (this.CUBBY_SIZE + this.WOOD_THICKNESS);
      const cubbyCenter = cubbyLeft + this.CUBBY_SIZE / 2;

      const plane = new THREE.Mesh(planeGeom, emptyMaterial);
      plane.position.set(cubbyCenter, 0, -this.SHELF_DEPTH / 2 + 2);
      this.shelfGroup.add(plane);
    }
  }

  _addEventListeners() {
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('click', this._onClick);
    this.canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
  }

  _removeEventListeners() {
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('click', this._onClick);
    this.canvas.removeEventListener('touchstart', this._onTouchStart);
  }

  /**
   * Hover: highlight spine with emissive glow.
   */
  _onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this._mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this._raycaster.setFromCamera(this._mouse, this.camera);
    const intersects = this._raycaster.intersectObjects(this.boxMeshes, false);

    let newHovered = -1;
    if (intersects.length > 0) {
      const mesh = intersects[0].object;
      newHovered = mesh.userData.gameIndex;
    }

    if (newHovered !== this._hoveredIndex) {
      // Remove highlight from old
      if (this._hoveredIndex >= 0 && this._hoveredIndex < this.boxMeshes.length) {
        this._setBoxEmissive(this._hoveredIndex, 0x000000);
      }
      // Add highlight to new
      if (newHovered >= 0) {
        this._setBoxEmissive(newHovered, 0x332211);
        this.canvas.style.cursor = 'pointer';
      } else {
        this.canvas.style.cursor = 'default';
      }
      this._hoveredIndex = newHovered;
    }
  }

  _setBoxEmissive(gameIndex, emissiveColor) {
    const mesh = this.boxMeshes[gameIndex];
    if (!mesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      mat.emissive = new THREE.Color(emissiveColor);
    }
  }

  /**
   * Click: pull out the clicked game box.
   */
  _onClick(e) {
    if (this._animating) return;

    const rect = this.canvas.getBoundingClientRect();
    this._mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this._raycaster.setFromCamera(this._mouse, this.camera);
    const intersects = this._raycaster.intersectObjects(this.boxMeshes, false);

    if (intersects.length > 0) {
      const mesh = intersects[0].object;
      const gameIndex = mesh.userData.gameIndex;

      // If clicking the already-pulled-out box, push it back
      if (gameIndex === this._pulledOutIndex) {
        this.pushBack();
        return;
      }

      // If another box is already out, push it back first then pull new one
      if (this._pulledOutIndex >= 0) {
        this._pendingPullIndex = gameIndex;
        this.pushBack(() => {
          this.pullOut(this._pendingPullIndex);
          this._pendingPullIndex = -1;
        });
        return;
      }

      this.pullOut(gameIndex);
    }
  }

  _onTouchStart(e) {
    if (e.touches.length !== 1) return;
    e.preventDefault();
    const touch = e.touches[0];

    // Simulate click
    const fakeEvent = {
      clientX: touch.clientX,
      clientY: touch.clientY,
    };
    this._onClick(fakeEvent);
  }

  /**
   * Animate a box out of the shelf and rotate to show cover.
   * @param {number} gameIndex
   * @param {Function} [onComplete]
   */
  pullOut(gameIndex, onComplete) {
    if (this._animating) return;
    if (gameIndex < 0 || gameIndex >= this.boxMeshes.length) return;

    this._animating = true;
    this._pulledOutIndex = gameIndex;
    this._animationProgress = 0;
    this._animationDirection = 1;

    const mesh = this.boxMeshes[gameIndex];
    const origPos = this._boxOriginalPositions[gameIndex];
    const origRot = this._boxOriginalRotations[gameIndex];

    // Target: move forward (z+150), center horizontally, rotate -90 degrees on y to show +x face
    const targetZ = origPos.z + 150;
    const targetX = 0; // center
    const targetRotY = origRot.y - Math.PI / 2;

    const duration = 500; // ms
    const startTime = performance.now();

    const animateFrame = () => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);

      mesh.position.x = origPos.x + (targetX - origPos.x) * eased;
      mesh.position.z = origPos.z + (targetZ - origPos.z) * eased;
      mesh.rotation.y = origRot.y + (targetRotY - origRot.y) * eased;

      if (t < 1) {
        requestAnimationFrame(animateFrame);
      } else {
        this._animating = false;
        if (this.onBoxClick) {
          this.onBoxClick(gameIndex);
        }
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(animateFrame);
  }

  /**
   * Animate the currently pulled-out box back into its cubby.
   * @param {Function} [onComplete]
   */
  pushBack(onComplete) {
    if (this._pulledOutIndex < 0) {
      if (onComplete) onComplete();
      return;
    }

    this._animating = true;
    const gameIndex = this._pulledOutIndex;
    const mesh = this.boxMeshes[gameIndex];
    const origPos = this._boxOriginalPositions[gameIndex];
    const origRot = this._boxOriginalRotations[gameIndex];

    const startPos = mesh.position.clone();
    const startRot = mesh.rotation.clone();

    const duration = 400; // ms
    const startTime = performance.now();

    const animateFrame = () => {
      const elapsed = performance.now() - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease in-out quad
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      mesh.position.x = startPos.x + (origPos.x - startPos.x) * eased;
      mesh.position.z = startPos.z + (origPos.z - startPos.z) * eased;
      mesh.rotation.y = startRot.y + (origRot.y - startRot.y) * eased;

      if (t < 1) {
        requestAnimationFrame(animateFrame);
      } else {
        mesh.position.copy(origPos);
        mesh.rotation.copy(origRot);
        this._pulledOutIndex = -1;
        this._animating = false;
        if (onComplete) onComplete();
      }
    };

    requestAnimationFrame(animateFrame);
  }

  _onResize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;
    this.renderer.setSize(this.width, this.height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  _animate() {
    if (!this._running) return;
    requestAnimationFrame(this._animate);

    // Handle fade
    if (this._fading) {
      const fadeSpeed = 0.04;
      const diff = this._targetOpacity - this._opacity;
      if (Math.abs(diff) < fadeSpeed) {
        this._opacity = this._targetOpacity;
        this._fading = false;
        if (this._opacity <= 0) {
          this.canvas.style.display = 'none';
          this._running = false;
          this._removeEventListeners();
        }
        if (this._fadeCallback) {
          const cb = this._fadeCallback;
          this._fadeCallback = null;
          cb();
        }
      } else {
        this._opacity += Math.sign(diff) * fadeSpeed;
      }
      this._setAllOpacity(this._opacity);
      this.canvas.style.opacity = this._opacity;
    }

    this.renderer.render(this.scene, this.camera);
  }

  _setAllOpacity(opacity) {
    // Set opacity on all box materials
    for (const mesh of this.boxMeshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        mat.opacity = opacity;
        mat.transparent = true;
      }
    }
    // Set opacity on shelf materials
    if (this._shelfMaterials) {
      for (const mat of this._shelfMaterials) {
        mat.opacity = opacity;
        mat.transparent = true;
      }
    }
  }

  /**
   * Show the shelf with a fade-in.
   * @param {Function} [onComplete]
   */
  show(onComplete) {
    this._visible = true;
    this.canvas.style.display = 'block';
    this.canvas.style.opacity = '0';
    this._opacity = 0;
    this._targetOpacity = 1;
    this._fading = true;
    this._fadeCallback = onComplete || null;

    if (!this._running) {
      this._running = true;
      this._addEventListeners();
      requestAnimationFrame(this._animate);
    }
  }

  /**
   * Hide the shelf with a fade-out.
   * @param {Function} [onComplete]
   */
  hide(onComplete) {
    this._visible = false;
    this._targetOpacity = 0;
    this._fading = true;
    this._fadeCallback = onComplete || null;
  }

  /**
   * Whether the shelf is currently visible.
   */
  get visible() {
    return this._visible;
  }

  destroy() {
    this._running = false;
    this._removeEventListeners();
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
