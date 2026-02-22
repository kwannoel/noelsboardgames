import * as THREE from 'three';

export class CarouselScene {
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

    // Carousel rotation state
    this._groupAngle = 0;
    this._autoRotateSpeed = 0.003; // radians per frame
    this._isDragging = false;
    this._dragStartX = 0;
    this._dragAngleStart = 0;
    this._dragVelocity = 0;
    this._lastDragX = 0;
    this._wasDragged = false; // track if a drag happened (vs a click)

    const rect = canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    // Scene
    this.scene = new THREE.Scene();

    // Camera - perspective for 3D depth
    const aspect = this.width / this.height;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 1, 2000);
    this.camera.position.set(0, 30, 350);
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
    const ambient = new THREE.AmbientLight(0xfff0e0, 0.5);
    this.scene.add(ambient);

    // Key light from above-front
    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
    keyLight.position.set(50, 200, 300);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 50;
    keyLight.shadow.camera.far = 800;
    keyLight.shadow.camera.left = -200;
    keyLight.shadow.camera.right = 200;
    keyLight.shadow.camera.top = 200;
    keyLight.shadow.camera.bottom = -200;
    this.scene.add(keyLight);

    // Fill light from below-left
    const fillLight = new THREE.DirectionalLight(0xffe8c0, 0.4);
    fillLight.position.set(-100, -50, 200);
    this.scene.add(fillLight);

    // Warm rim light from behind
    const rimLight = new THREE.PointLight(0xd4a843, 0.8, 600);
    rimLight.position.set(0, 100, -200);
    this.scene.add(rimLight);

    // Create carousel group
    this.carouselGroup = new THREE.Group();
    this.scene.add(this.carouselGroup);

    // Box meshes
    this.boxMeshes = [];
    this._raycaster = new THREE.Raycaster();
    this._mouse = new THREE.Vector2();

    // Create boxes
    this._createBoxes();

    // Bind event handlers
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onResize = this._onResize.bind(this);
    this._animate = this._animate.bind(this);

    window.addEventListener('resize', this._onResize);
  }

  _createBoxes() {
    const numBoxes = this.games.length;
    const radius = 130;
    const textureLoader = new THREE.TextureLoader();

    for (let i = 0; i < numBoxes; i++) {
      const game = this.games[i];
      const angle = (i / numBoxes) * Math.PI * 2;

      // Box dimensions (like a board game box)
      const boxW = 70;
      const boxH = 70;
      const boxD = 18;
      const geometry = new THREE.BoxGeometry(boxW, boxH, boxD);

      // Create materials for each face
      // Order: +x, -x, +y, -y, +z (front), -z (back)
      const sideColor = new THREE.Color(game.color);
      const sideMaterial = new THREE.MeshPhysicalMaterial({
        color: sideColor,
        roughness: 0.6,
        metalness: 0.05,
        transparent: true,
      });

      // Darker shade for top/bottom
      const edgeColor = sideColor.clone().multiplyScalar(0.7);
      const edgeMaterial = new THREE.MeshPhysicalMaterial({
        color: edgeColor,
        roughness: 0.7,
        metalness: 0.05,
        transparent: true,
      });

      // Front face material with texture
      const frontMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.4,
        metalness: 0.0,
        transparent: true,
      });

      // Load texture for front face
      textureLoader.load(game.image, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        frontMaterial.map = texture;
        frontMaterial.needsUpdate = true;
      });

      // Back face - slightly darker version of game color
      const backColor = sideColor.clone().multiplyScalar(0.85);
      const backMaterial = new THREE.MeshPhysicalMaterial({
        color: backColor,
        roughness: 0.5,
        metalness: 0.05,
        transparent: true,
      });

      const materials = [
        sideMaterial,   // +x right
        sideMaterial,   // -x left
        edgeMaterial,   // +y top
        edgeMaterial,   // -y bottom
        frontMaterial,  // +z front
        backMaterial,   // -z back
      ];

      const mesh = new THREE.Mesh(geometry, materials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Position in circle
      mesh.position.x = Math.sin(angle) * radius;
      mesh.position.z = Math.cos(angle) * radius;
      mesh.position.y = -10; // slight offset down from center

      // Tilt the box slightly (like on a display)
      mesh.rotation.x = -0.15; // slight backward tilt

      // Face outward from center, with slight angle so you can see 3D depth
      mesh.rotation.y = angle + 0.3;

      mesh.userData = { gameIndex: i };
      this.boxMeshes.push(mesh);
      this.carouselGroup.add(mesh);
    }
  }

  _addEventListeners() {
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
    this.canvas.addEventListener('touchstart', this._onTouchStart, { passive: false });
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('touchend', this._onTouchEnd);
  }

  _removeEventListeners() {
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.canvas.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('touchend', this._onTouchEnd);
  }

  _onMouseDown(e) {
    this._isDragging = true;
    this._wasDragged = false;
    this._dragStartX = e.clientX;
    this._lastDragX = e.clientX;
    this._dragAngleStart = this._groupAngle;
    this._dragVelocity = 0;
  }

  _onMouseMove(e) {
    if (!this._isDragging) return;
    const dx = e.clientX - this._dragStartX;
    if (Math.abs(dx) > 3) {
      this._wasDragged = true;
    }
    this._dragVelocity = (e.clientX - this._lastDragX) * 0.008;
    this._lastDragX = e.clientX;
    this._groupAngle = this._dragAngleStart + dx * 0.008;
  }

  _onMouseUp(e) {
    if (!this._isDragging) return;
    this._isDragging = false;

    if (!this._wasDragged) {
      this._handleClick(e.clientX, e.clientY);
    }
  }

  _onTouchStart(e) {
    if (e.touches.length !== 1) return;
    e.preventDefault();
    const touch = e.touches[0];
    this._isDragging = true;
    this._wasDragged = false;
    this._dragStartX = touch.clientX;
    this._lastDragX = touch.clientX;
    this._dragAngleStart = this._groupAngle;
    this._dragVelocity = 0;
  }

  _onTouchMove(e) {
    if (!this._isDragging || e.touches.length !== 1) return;
    e.preventDefault();
    const touch = e.touches[0];
    const dx = touch.clientX - this._dragStartX;
    if (Math.abs(dx) > 3) {
      this._wasDragged = true;
    }
    this._dragVelocity = (touch.clientX - this._lastDragX) * 0.008;
    this._lastDragX = touch.clientX;
    this._groupAngle = this._dragAngleStart + dx * 0.008;
  }

  _onTouchEnd(e) {
    if (!this._isDragging) return;
    this._isDragging = false;

    if (!this._wasDragged && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      this._handleClick(touch.clientX, touch.clientY);
    }
  }

  _handleClick(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this._mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this._mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this._raycaster.setFromCamera(this._mouse, this.camera);
    const intersects = this._raycaster.intersectObjects(this.boxMeshes, false);

    if (intersects.length > 0 && this.onBoxClick) {
      const mesh = intersects[0].object;
      this.onBoxClick(mesh.userData.gameIndex);
    }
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
        // Update canvas visibility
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
      // Apply opacity to all box materials
      this._setBoxOpacity(this._opacity);
      this.canvas.style.opacity = this._opacity;
    }

    // Auto-rotate when not dragging
    if (!this._isDragging) {
      // Apply inertia from drag
      if (Math.abs(this._dragVelocity) > 0.0001) {
        this._groupAngle += this._dragVelocity;
        this._dragVelocity *= 0.96; // friction
      } else {
        this._dragVelocity = 0;
        this._groupAngle += this._autoRotateSpeed;
      }
    }

    // Apply rotation
    this.carouselGroup.rotation.y = this._groupAngle;

    // Slight bobbing animation for each box
    const time = performance.now() * 0.001;
    for (let i = 0; i < this.boxMeshes.length; i++) {
      const mesh = this.boxMeshes[i];
      mesh.position.y = -10 + Math.sin(time * 0.8 + i * 1.2) * 3;
    }

    this.renderer.render(this.scene, this.camera);
  }

  _setBoxOpacity(opacity) {
    for (const mesh of this.boxMeshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        mat.opacity = opacity;
        mat.transparent = true;
      }
    }
  }

  /**
   * Show the carousel with a fade-in.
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
    this._dragVelocity = 0;

    if (!this._running) {
      this._running = true;
      this._addEventListeners();
      requestAnimationFrame(this._animate);
    }
  }

  /**
   * Hide the carousel with a fade-out.
   * @param {Function} [onComplete]
   */
  hide(onComplete) {
    this._visible = false;
    this._targetOpacity = 0;
    this._fading = true;
    this._fadeCallback = onComplete || null;
  }

  /**
   * Whether the carousel is currently visible.
   */
  get visible() {
    return this._visible;
  }

  destroy() {
    this._running = false;
    this._removeEventListeners();
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
    for (const mesh of this.boxMeshes) {
      mesh.geometry.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (mat.map) mat.map.dispose();
        mat.dispose();
      }
    }
  }
}
