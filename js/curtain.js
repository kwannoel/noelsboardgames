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
        const y = -(v / segsH) * height;
        this.particles.push(new Particle(x, y, 0, MASS));
      }
    }

    // Create structural constraints
    for (let v = 0; v < segsH; v++) {
      for (let u = 0; u < segsW; u++) {
        this.constraints.push([this.particle(u, v), this.particle(u + 1, v), restW]);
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
    for (const p of this.particles) {
      p.addForce(gravity);
      p.integrate(TIMESTEP_SQ);
    }

    for (let iter = 0; iter < 3; iter++) {
      for (const c of this.constraints) {
        satisfyConstraint(c[0], c[1], c[2]);
      }
    }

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

export class CurtainScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.isOpen = false;
    this._animating = false;
    this._onComplete = null;
    this._openAmount = 0;
    this._targetOpen = 0;
    this._settleFrames = 0;

    const rect = canvas.parentElement.getBoundingClientRect();
    this.width = rect.width;
    this.height = rect.height;

    // Scene
    this.scene = new THREE.Scene();

    // Camera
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

    // Curtain material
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
    const panelW = viewWidth / 2 + 10;
    const panelH = viewHeight;
    const segs = 15;

    this.leftCloth = new Cloth(segs, segs, panelW, panelH);
    this.rightCloth = new Cloth(segs, segs, panelW, panelH);

    this.leftGeo = new THREE.PlaneGeometry(panelW, panelH, segs, segs);
    this.rightGeo = new THREE.PlaneGeometry(panelW, panelH, segs, segs);

    this.leftMesh = new THREE.Mesh(this.leftGeo, this.material);
    this.rightMesh = new THREE.Mesh(this.rightGeo, this.material);

    // Offset cloth particle positions to position left/right panels
    // Don't use mesh.position — particles drive geometry vertices directly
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

    // Run initial simulation frames so cloth settles into drape
    this._settleFrames = 120;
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

    if (this._animating) {
      const speed = 0.025;
      const diff = this._targetOpen - this._openAmount;
      if (Math.abs(diff) < speed) {
        this._openAmount = this._targetOpen;
        this._animating = false;
        this._settleFrames = 120; // let cloth settle after animation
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

    // Only run physics while animating or settling
    if (this._animating || this._settleFrames > 0) {
      if (this._settleFrames > 0) this._settleFrames--;
      this.leftCloth.simulate();
      this.rightCloth.simulate();
      this._syncClothToGeometry();
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updatePins() {
    const offset = this._openAmount * this.panelW * 0.9;

    for (let u = 0; u <= this.leftCloth.w; u++) {
      const p = this.leftCloth.particle(u, 0);
      const baseX = (u / this.leftCloth.w - 0.5) * this.panelW - this.panelW / 2;
      p.original.x = baseX - offset;
    }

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
