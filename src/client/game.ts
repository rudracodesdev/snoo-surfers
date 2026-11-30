import * as THREE from 'three';
import {
  LANES, JUMP_VELOCITY, GRAVITY, TRAIN_HEIGHT, TRAIN_LENGTH, LOW_BARRIER_HEIGHT,
  BODY_COLORS, EYE_COLORS, HEADGEAR_OPTIONS, OUTFIT_OPTIONS,
  COSTUME_CATEGORIES, COSTUMES
} from './constants.js';
import { sound } from './audio.js';
import {
  buildSnooCharacter, buildRedditDog,
  animateSnoo, animateRedditDog, animateBustedScene
} from './characters.js';
import { SubwayWorld } from './world.js';
import { Top50Leaderboard } from './leaderboard.js';

const PROFILE_KEY = 'snoo_surfers_profile_v1';

class SnooSurfersGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#7ec8f2');
    this.scene.fog = new THREE.Fog('#7ec8f2', 55, 135);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 150);
    this._setRunCamera();

    const hemi = new THREE.HemisphereLight('#ffffff', '#64748b', 1.15);
    const dir = new THREE.DirectionalLight('#ffffff', 0.95);
    dir.position.set(12, 24, 14);
    this.scene.add(hemi, dir);

    this.world = new SubwayWorld(this.scene);

    this.profile = this._loadProfile();
    this.runnerMesh = null;
    this.chaserMesh = null;
    this.dogMesh = null;
    this._rebuildCharacters();

    this.state = 'START';
    this.prevStateBeforeModal = 'START';
    this.currentLane = 1;
    this.previousLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.groundY = 0;
    this.velY = 0;
    this.isRolling = false;
    this.rollTimer = 0;

    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;

    this.bustedTimer = 0;
    this.bustedReason = '';

    this.speed = 19.5;
    this.score = 0;
    this.upvotes = 0;
    this.combo = 0;
    this.magnetTimer = 0;
    this.stumbleTimer = 0;
    this.chaserX = 0;
    this.chaserZ = 3.2;
    this.dogX = 0.92;

    this.previewYaw = 0.25;
    this.isDraggingPreview = false;
    this.dragStartX = 0;
    this.activeCategory = 'All';

    this.leaderboard = new Top50Leaderboard((entries, isLive) => this._renderLeaderboard(entries, isLive));
    this.leaderboard.init();

    this._initUI();
    this._bindInputs();
    this.world.reset();

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(PROFILE_KEY));
      if (saved && saved.username) return saved;
    } catch {}
    return {
      username: 'snoo_surfer',
      costumeId: 'custom',
      costumeName: 'Base / Custom',
      body: '#ffffff',
      eye: '#ff4500',
      hat: 'antenna',
      outfit: 'classic'
    };
  }

  _saveProfile() {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile));
    document.getElementById('hud-username').textContent = `u/${this.profile.username}`;
  }

  _rebuildCharacters() {
    if (this.runnerMesh) this.scene.remove(this.runnerMesh);
    this.runnerMesh = buildSnooCharacter(this.profile, false);
    this.runnerMesh.userData.baseScale = 0.72;
    this.runnerMesh.rotation.y = Math.PI;
    this.scene.add(this.runnerMesh);

    if (!this.chaserMesh) {
      this.chaserMesh = buildSnooCharacter({}, true);
      this.chaserMesh.userData.baseScale = 1.18;
      this.chaserMesh.rotation.y = Math.PI;
      this.chaserMesh.position.set(0, 0, 3.2);
      this.scene.add(this.chaserMesh);
    }

    if (!this.dogMesh) {
      this.dogMesh = buildRedditDog();
      this.dogMesh.rotation.y = Math.PI;
      this.dogMesh.position.set(0.92, 0, 2.85);
      this.scene.add(this.dogMesh);
    }
  }

  _setRunCamera() {
    this.camera.clearViewOffset();
    this.camera.position.set(0, 5.4, 8.6);
    this.camera.lookAt(0, 1.5, -11.5);
  }

  _setCustomizerCamera() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.setViewOffset(w, h, 0, h * 0.24, w, h);
    this.camera.position.set(0, 1.35, 4.35);
    this.camera.lookAt(0, 0.92, 0);
  }

  startGame() {
    sound.init();
    this.state = 'PLAYING';
    this.currentLane = 1;
    this.previousLane = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.groundY = 0;
    this.velY = 0;
    this.isRolling = false;
    this.rollTimer = 0;
    this.jumpBufferTimer = 0;
    this.coyoteTimer = 0;
    this.bustedTimer = 0;

    this.speed = 19.5;
    this.score = 0;
    this.upvotes = 0;
    this.combo = 0;
    this.magnetTimer = 0;
    this.stumbleTimer = 2.6;
    this.chaserX = 0;
    this.chaserZ = 2.8;
    this.dogX = 0.92;

    this.runnerMesh.position.set(0, 0, 0);
    this.runnerMesh.rotation.y = Math.PI;

    this.chaserMesh.visible = true;
    this.chaserMesh.position.set(0, 0, this.chaserZ);
    this.chaserMesh.rotation.y = Math.PI;

    this.dogMesh.visible = true;
    this.dogMesh.position.set(this.dogX, 0, this.chaserZ - 0.35);
    this.dogMesh.rotation.y = Math.PI;

    this._setRunCamera();
    this.world.reset();
    this._hideAllScreens();
  }

  _hideAllScreens() {
    ['screen-start', 'screen-pause', 'screen-gameover', 'customizer-drawer'].forEach((id) => {
      document.getElementById(id).classList.add('hidden');
    });
  }

  openCustomizer(returnState) {
    this.prevStateBeforeModal = returnState || this.state;
    this.state = 'CUSTOMIZING';
    this._hideAllScreens();
    document.getElementById('customizer-drawer').classList.remove('hidden');

    this.runnerMesh.position.set(0, 0, 0);
    this.runnerMesh.rotation.y = this.previewYaw;
    this.chaserMesh.visible = false;
    this.dogMesh.visible = false;
    this._setCustomizerCamera();
    this._syncCustomizerUI();
  }

  closeCustomizer() {
    this._saveProfile();
    this.runnerMesh.rotation.y = Math.PI;
    this.chaserMesh.visible = true;
    this.dogMesh.visible = true;
    this._setRunCamera();
    this._hideAllScreens();

    if (this.prevStateBeforeModal === 'GAMEOVER') {
      this.state = 'GAMEOVER';
      document.getElementById('screen-gameover').classList.remove('hidden');
    } else {
      this.state = 'START';
      document.getElementById('screen-start').classList.remove('hidden');
    }
  }

  moveLane(dir) {
    if (this.state !== 'PLAYING') return;
    const next = Math.max(0, Math.min(2, this.currentLane + dir));
    if (next === this.currentLane) return;

    // Prevent switching laterally into the high side wall of a train or ramp car
    for (const obs of this.world.obstacles) {
      if (obs.lane !== next) continue;
      const cz = obs.mesh.position.z;
      const zFront = cz + obs.halfLen;
      const zBack = cz - obs.halfLen;
      if (0 <= zFront + 0.15 && 0 >= zBack - 0.15) {
        const blockH = obs.type === 'RAMP_TRAIN' ? this._getRampSurfaceY(obs) : (obs.type === 'TRAIN' ? TRAIN_HEIGHT : 0);
        if (blockH > this.playerY + 0.45) {
          this._triggerStumble('SIDE-SWIPED CAR! GIANT SNOO CLOSED IN!');
          return;
        }
      }
    }

    this.previousLane = this.currentLane;
    this.currentLane = next;
    sound.playLane();
  }

  jump() {
    if (this.state !== 'PLAYING') return;
    this.jumpBufferTimer = 0.15;
    this._tryExecuteJump();
  }

  _tryExecuteJump() {
    const isGrounded = this.playerY <= this.groundY + 0.08;
    const hasCoyote = this.coyoteTimer > 0 && this.velY <= 0;
    if ((isGrounded || hasCoyote) && this.jumpBufferTimer > 0) {
      this.velY = JUMP_VELOCITY;
      this.isRolling = false;
      this.jumpBufferTimer = 0;
      this.coyoteTimer = 0;
      sound.playJump();
    }
  }

  roll() {
    if (this.state !== 'PLAYING') return;
    this.isRolling = true;
    this.rollTimer = 0.62;
    this.jumpBufferTimer = 0;
    if (this.playerY > this.groundY) {
      this.velY = Math.min(this.velY, -22);
    }
    sound.playRoll();
  }

  _triggerStumble(reason) {
    if (this.stumbleTimer > 0.35) {
      this._triggerBusted(reason || 'CAUGHT BY GIANT CLASSIC SNOO!');
      return;
    }
    this.stumbleTimer = 3.2;
    this.chaserZ = 2.1;
    sound.playStumble();
  }

  _triggerBusted(reason) {
    if (this.state === 'BUSTED' || this.state === 'GAMEOVER') return;
    this.state = 'BUSTED';
    this.bustedTimer = 1.35;
    this.bustedReason = reason;
    this.isRolling = false;
    this.velY = 0;
    this.playerY = this.groundY;
    document.getElementById('powerup-banner').classList.add('hidden');
    document.getElementById('chase-warning').classList.add('hidden');
    sound.playCrash();
  }

  _updateBustedCutscene(dt, time) {
    this.bustedTimer -= dt;

    this.runnerMesh.position.set(this.playerX, this.playerY, 0);
    this.runnerMesh.rotation.y = Math.PI - 0.55;

    const targetChaserX = this.playerX - 0.78;
    const targetChaserZ = 0.15;
    this.chaserX += (targetChaserX - this.chaserX) * Math.min(1, dt * 12);
    this.chaserZ += (targetChaserZ - this.chaserZ) * Math.min(1, dt * 12);
    this.chaserMesh.position.set(this.chaserX, this.playerY, this.chaserZ);
    this.chaserMesh.rotation.y = Math.PI + 0.78;

    const targetDogX = this.playerX + 0.82;
    this.dogX += (targetDogX - this.dogX) * Math.min(1, dt * 12);
    this.dogMesh.position.x = this.dogX;
    this.dogMesh.position.z += (0.55 - this.dogMesh.position.z) * Math.min(1, dt * 12);
    this.dogMesh.rotation.y = Math.PI - 0.65;

    const camTargetPos = new THREE.Vector3(this.playerX, this.playerY + 3.45, 5.1);
    this.camera.position.lerp(camTargetPos, Math.min(1, dt * 7));
    this.camera.lookAt(this.playerX, this.playerY + 0.85, -0.4);

    animateBustedScene(this.runnerMesh, this.chaserMesh, this.dogMesh, time);
    this.dogMesh.position.y += this.playerY;

    if (this.bustedTimer <= 0) {
      this._finalizeGameOver(this.bustedReason);
    }
  }

  async _finalizeGameOver(reason) {
    if (this.state === 'GAMEOVER') return;
    this.state = 'GAMEOVER';

    const finalScore = Math.floor(this.score);
    document.getElementById('gameover-reason').textContent = reason;
    document.getElementById('final-score').textContent = finalScore.toLocaleString();
    document.getElementById('final-upvotes').textContent = this.upvotes.toLocaleString();
    document.getElementById('screen-gameover').classList.remove('hidden');

    const syncEl = document.getElementById('sync-status');
    syncEl.textContent = '🏆 Recording run to Top 50 Distinct Runners...';

    try {
      await this.leaderboard.submitRun({
        username: this.profile.username,
        costumeName: this.profile.costumeName,
        score: finalScore,
        upvotes: this.upvotes
      });
      const me = this.leaderboard.entries.find(
        (e) => e.canonicalId === this.profile.username.toLowerCase()
      );
      document.getElementById('final-best').textContent = (me ? me.bestScore : finalScore).toLocaleString();
      syncEl.textContent = `✓ Saved for u/${this.profile.username} (1 distinct rank)`;
    } catch {
      document.getElementById('final-best').textContent = finalScore.toLocaleString();
      syncEl.textContent = '✓ Saved locally';
    }
  }

  _evalRampHeightAtLocalZ(localZ) {
    const halfLen = TRAIN_LENGTH / 2;
    const flatStartLocalZ = -halfLen + 1.8;
    if (localZ > halfLen + 0.2 || localZ < -halfLen - 0.2) return 0;
    if (localZ <= flatStartLocalZ) return TRAIN_HEIGHT;
    const t = Math.max(0, Math.min(1, (halfLen - localZ) / (halfLen - flatStartLocalZ)));
    return 0.02 + t * (TRAIN_HEIGHT - 0.02);
  }

  _getRampSurfaceY(obs) {
    const cz = obs.mesh.position.z;
    const yCenter = this._evalRampHeightAtLocalZ(-cz);
    const yFrontFoot = this._evalRampHeightAtLocalZ(-cz - 0.48);
    const raw = Math.max(yCenter, yFrontFoot);
    return raw > 0 ? raw + 0.06 : 0;
  }

  _updatePhysics(dt) {
    this.speed = Math.min(36, this.speed + dt * 0.28);
    const mult = this.magnetTimer > 0 ? 2 : 1;
    this.score += this.speed * dt * 2.2 * mult;

    if (this.magnetTimer > 0) {
      this.magnetTimer = Math.max(0, this.magnetTimer - dt);
      document.getElementById('powerup-banner').classList.remove('hidden');
      document.getElementById('powerup-timer').textContent = `${this.magnetTimer.toFixed(1)}s`;
    } else {
      document.getElementById('powerup-banner').classList.add('hidden');
    }

    const targetX = LANES[this.currentLane];
    this.playerX += (targetX - this.playerX) * Math.min(1, dt * 16);

    let supportY = 0;
    for (const obs of this.world.obstacles) {
      if (obs.lane !== this.currentLane) continue;
      const cz = obs.mesh.position.z;
      const zFront = cz + obs.halfLen;
      const zBack = cz - obs.halfLen;

      if (obs.type === 'RAMP_TRAIN') {
        const rampY = this._getRampSurfaceY(obs);
        if (rampY > 0 && this.playerY >= rampY - 0.55) {
          supportY = Math.max(supportY, rampY);
        }
      } else if (obs.type === 'TRAIN') {
        if (0 <= zFront + 0.45 && 0 >= zBack - 0.45 && this.playerY >= TRAIN_HEIGHT - 0.38) {
          supportY = Math.max(supportY, TRAIN_HEIGHT);
        }
      }
    }

    if (this.groundY >= TRAIN_HEIGHT - 0.25 && supportY === 0 && this.velY <= 0) {
      this.coyoteTimer = 0.16;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    this.groundY = supportY;

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      this._tryExecuteJump();
    }

    this.velY += GRAVITY * dt;
    this.playerY += this.velY * dt;
    if (this.playerY <= this.groundY) {
      this.playerY = this.groundY;
      this.velY = 0;
    }

    if (this.isRolling) {
      this.rollTimer -= dt;
      if (this.rollTimer <= 0) this.isRolling = false;
    }

    this.runnerMesh.position.set(this.playerX, this.playerY, 0);

    const playerHeadY = this.playerY + (this.isRolling ? 0.55 : 1.42);
    for (const obs of this.world.obstacles) {
      if (obs.lane !== this.currentLane) continue;
      const cz = obs.mesh.position.z;

      if (obs.type === 'TRAIN') {
        const zFront = cz + obs.halfLen;
        const zBack = cz - obs.halfLen;

        if (this.playerY >= TRAIN_HEIGHT - 0.32) continue;

        if (0 <= zFront + 0.35 && 0 >= zBack - 0.35) {
          this._triggerBusted('CRASHED INTO TRAIN! USE RAMP CARS TO CLIMB ROOFS!');
          return;
        }
      } else if (obs.type === 'LOW_BARRIER') {
        if (Math.abs(cz) < 0.55 && this.playerY < LOW_BARRIER_HEIGHT - 0.12) {
          obs.mesh.position.z = 30;
          this._triggerStumble('TRIPPED ON BARRIER!');
        }
      } else if (obs.type === 'HIGH_BARRIER') {
        if (Math.abs(cz) < 0.55 && playerHeadY > 1.35) {
          obs.mesh.position.z = 30;
          this._triggerStumble('HIT OVERHEAD GATE! SWIPE DOWN TO ROLL!');
        }
      }
    }

    for (const up of this.world.upvotes) {
      if (up.collected) continue;
      const dist = up.mesh.position.distanceTo(this.runnerMesh.position.clone().setY(this.playerY + 0.8));
      if (dist < 1.25) {
        up.collected = true;
        this.combo++;
        this.upvotes += mult;
        this.score += 25 * mult;
        sound.playUpvote(this.combo);
      }
    }

    for (const pw of this.world.powerups) {
      if (pw.collected) continue;
      const dist = pw.mesh.position.distanceTo(this.runnerMesh.position.clone().setY(this.playerY + 0.8));
      if (dist < 1.35) {
        pw.collected = true;
        this.magnetTimer = 10.0;
        sound.playPowerup();
      }
    }

    if (this.stumbleTimer > 0) {
      this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
      this.chaserZ += (2.15 - this.chaserZ) * Math.min(1, dt * 6);
      document.getElementById('chase-warning').classList.remove('hidden');
    } else {
      this.chaserZ += (6.5 - this.chaserZ) * Math.min(1, dt * 2.5);
      document.getElementById('chase-warning').classList.add('hidden');
    }

    this.chaserX += (this.playerX - this.chaserX) * Math.min(1, dt * 9);
    this.chaserMesh.position.x = this.chaserX;
    this.chaserMesh.position.y += (this.playerY - this.chaserMesh.position.y) * Math.min(1, dt * 10);
    this.chaserMesh.position.z = this.chaserZ;

    const targetDogX = this.chaserX + 0.92;
    this.dogX += (targetDogX - this.dogX) * Math.min(1, dt * 11);
    this.dogMesh.position.x = this.dogX;
    this.dogMesh.position.z = this.chaserZ - 0.35;

    document.getElementById('hud-mult').textContent = `${mult}x`;
    document.getElementById('hud-score').textContent = String(Math.floor(this.score)).padStart(6, '0');
    document.getElementById('hud-upvotes').textContent = this.upvotes.toLocaleString();
  }

  _loop(now) {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const t = now / 1000;

    if (this.state === 'PLAYING') {
      this.world.update(dt, this.speed, t, this.magnetTimer > 0, this.runnerMesh.position);
      this._updatePhysics(dt);
      const isAirborne = this.playerY > this.groundY + 0.08;
      animateSnoo(this.runnerMesh, t, this.speed / 19.5, isAirborne, this.isRolling);
      animateSnoo(this.chaserMesh, t, this.speed / 19.5, isAirborne, false);
      animateRedditDog(this.dogMesh, t, this.speed / 19.5, false);
      this.dogMesh.position.y += this.chaserMesh.position.y;
    } else if (this.state === 'BUSTED') {
      this._updateBustedCutscene(dt, t);
    } else if (this.state === 'CUSTOMIZING') {
      animateSnoo(this.runnerMesh, t, 0.55, false, false);
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((next) => this._loop(next));
  }

  _initUI() {
    document.getElementById('hud-username').textContent = `u/${this.profile.username}`;
    const userInput = document.getElementById('input-username');
    userInput.value = this.profile.username;
    userInput.addEventListener('input', (e) => {
      this.profile.username = this.leaderboard.normalizeUsername(e.target.value);
      document.getElementById('hud-username').textContent = `u/${this.profile.username}`;
    });

    const tabsEl = document.getElementById('costume-tabs');
    COSTUME_CATEGORIES.forEach((cat) => {
      const btn = document.createElement('button');
      btn.className = `tab-pill ${cat === this.activeCategory ? 'active' : ''}`;
      btn.textContent = cat;
      btn.onclick = () => {
        this.activeCategory = cat;
        this._syncCustomizerUI();
      };
      tabsEl.appendChild(btn);
    });

    const bodyEl = document.getElementById('body-colors');
    BODY_COLORS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.className = 'swatch';
      sw.style.background = hex;
      sw.dataset.hex = hex;
      sw.onclick = () => {
        this.profile.costumeId = 'custom';
        this.profile.costumeName = 'Base / Custom';
        this.profile.body = hex;
        this._rebuildCharacters();
        this._syncCustomizerUI();
      };
      bodyEl.appendChild(sw);
    });

    const eyeEl = document.getElementById('eye-colors');
    EYE_COLORS.forEach((hex) => {
      const sw = document.createElement('button');
      sw.className = 'swatch';
      sw.style.background = hex;
      sw.dataset.hex = hex;
      sw.onclick = () => {
        this.profile.eye = hex;
        this._rebuildCharacters();
        this._syncCustomizerUI();
      };
      eyeEl.appendChild(sw);
    });

    const hatEl = document.getElementById('headgear-options');
    HEADGEAR_OPTIONS.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'chip-btn';
      btn.textContent = item.label;
      btn.dataset.id = item.id;
      btn.onclick = () => {
        this.profile.costumeId = 'custom';
        this.profile.costumeName = 'Base / Custom';
        this.profile.hat = item.id;
        this._rebuildCharacters();
        this._syncCustomizerUI();
      };
      hatEl.appendChild(btn);
    });

    const outfitEl = document.getElementById('outfit-options');
    OUTFIT_OPTIONS.forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'chip-btn';
      btn.textContent = item.label;
      btn.dataset.id = item.id;
      btn.onclick = () => {
        this.profile.costumeId = 'custom';
        this.profile.costumeName = 'Base / Custom';
        this.profile.outfit = item.id;
        this._rebuildCharacters();
        this._syncCustomizerUI();
      };
      outfitEl.appendChild(btn);
    });

    this._syncCustomizerUI();
  }

  _syncCustomizerUI() {
    document.querySelectorAll('#costume-tabs .tab-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.textContent === this.activeCategory);
    });

    const grid = document.getElementById('costume-grid');
    grid.innerHTML = '';
    const filtered = this.activeCategory === 'All'
      ? COSTUMES
      : COSTUMES.filter((c) => c.category === this.activeCategory || c.id === 'custom');

    filtered.forEach((costume) => {
      const card = document.createElement('div');
      card.className = `costume-card ${this.profile.costumeId === costume.id ? 'active' : ''}`;
      card.innerHTML = `
        <span class="c-emoji">${costume.emoji}</span>
        <span class="c-name">${costume.name}</span>
        <span class="c-cat">${costume.category}</span>
      `;
      card.onclick = () => {
        this.profile.costumeId = costume.id;
        this.profile.costumeName = costume.name;
        this.profile.body = costume.body;
        this.profile.eye = costume.eye;
        this.profile.hat = costume.hat;
        this.profile.outfit = costume.outfit;
        this._rebuildCharacters();
        this._syncCustomizerUI();
      };
      grid.appendChild(card);
    });

    document.querySelectorAll('#body-colors .swatch').forEach((s) => {
      s.classList.toggle('active', s.dataset.hex === this.profile.body);
    });
    document.querySelectorAll('#eye-colors .swatch').forEach((s) => {
      s.classList.toggle('active', s.dataset.hex === this.profile.eye);
    });
    document.querySelectorAll('#headgear-options .chip-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.id === this.profile.hat);
    });
    document.querySelectorAll('#outfit-options .chip-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.id === this.profile.outfit);
    });
  }

  _renderLeaderboard(entries, isLive) {
    const badge = document.getElementById('db-mode-badge');
    badge.textContent = isLive
      ? '🟢 LIVE FIRESTORE DB • TOP 50 DISTINCT USERS'
      : '🟡 LOCAL DB MODE • TOP 50 DISTINCT USERS';

    const myCanonical = this.profile.username.toLowerCase();
    const myIdx = entries.findIndex((e) => e.canonicalId === myCanonical);
    const rankBanner = document.getElementById('user-rank-banner');

    if (myIdx >= 0) {
      const me = entries[myIdx];
      rankBanner.textContent = `YOU: u/${me.username} • Rank #${myIdx + 1} • Best: ${me.bestScore.toLocaleString()} (${me.bestUpvotes} ⬆)`;
    } else {
      rankBanner.textContent = `YOU: u/${this.profile.username} • Unranked — Complete a run to enter Top 50!`;
    }

    const tbody = document.getElementById('lb-tbody');
    if (!entries.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="empty-cell">No runs recorded yet. Be the #1 Reddit Runner!</td></tr>';
      return;
    }

    tbody.innerHTML = entries.map((row, idx) => {
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const isMe = row.canonicalId === myCanonical;
      return `
        <tr class="${isMe ? 'me-row' : ''}">
          <td>${medal}</td>
          <td><strong>u/${row.username}</strong><br><small style="color:#94a3b8">${row.costume || 'Base'}</small></td>
          <td style="color:#facc15;font-weight:800">${Number(row.bestScore).toLocaleString()}</td>
          <td style="color:#ff8717;font-weight:800">⬆ ${Number(row.bestUpvotes).toLocaleString()}</td>
        </tr>
      `;
    }).join('');
  }

  _bindInputs() {
    document.getElementById('btn-play').onclick = () => this.startGame();
    document.getElementById('btn-play-again').onclick = () => this.startGame();
    document.getElementById('btn-restart-pause').onclick = () => this.startGame();

    document.getElementById('btn-pause').onclick = () => {
      if (this.state === 'PLAYING') {
        this.state = 'PAUSED';
        document.getElementById('screen-pause').classList.remove('hidden');
      } else if (this.state === 'PAUSED') {
        this.state = 'PLAYING';
        document.getElementById('screen-pause').classList.add('hidden');
      }
    };

    document.getElementById('btn-resume').onclick = () => {
      this.state = 'PLAYING';
      document.getElementById('screen-pause').classList.add('hidden');
    };

    document.getElementById('btn-mute').onclick = (e) => {
      const muted = sound.toggleMute();
      e.target.textContent = muted ? '🔇' : '🔊';
    };

    document.getElementById('btn-start-custom').onclick = () => this.openCustomizer('START');
    document.getElementById('btn-over-custom').onclick = () => this.openCustomizer('GAMEOVER');
    document.getElementById('btn-done-custom').onclick = () => this.closeCustomizer();

    document.getElementById('btn-random-snoo').onclick = () => {
      const pick = COSTUMES[Math.floor(Math.random() * COSTUMES.length)];
      this.profile.costumeId = pick.id;
      this.profile.costumeName = pick.name;
      this.profile.body = pick.body;
      this.profile.eye = pick.eye;
      this.profile.hat = pick.hat;
      this.profile.outfit = pick.outfit;
      this._rebuildCharacters();
      this._syncCustomizerUI();
    };

    const openLb = () => {
      this._renderLeaderboard(this.leaderboard.entries, this.leaderboard.isLiveFirebase);
      document.getElementById('leaderboard-modal').classList.remove('hidden');
    };
    document.getElementById('btn-open-lb-hud').onclick = openLb;
    document.getElementById('btn-start-lb').onclick = openLb;
    document.getElementById('btn-over-lb').onclick = openLb;
    document.getElementById('btn-close-lb').onclick = () => {
      document.getElementById('leaderboard-modal').classList.add('hidden');
    };

    window.addEventListener('keydown', (e) => {
      if (this.state !== 'PLAYING') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.moveLane(-1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.moveLane(1);
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') this.jump();
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.roll();
    });

    let touchStartX = 0;
    let touchStartY = 0;

    const onStart = (x, y) => {
      touchStartX = x;
      touchStartY = y;
      if (this.state === 'CUSTOMIZING') {
        this.isDraggingPreview = true;
        this.dragStartX = x;
      }
    };

    const onMove = (x) => {
      if (this.state === 'CUSTOMIZING' && this.isDraggingPreview) {
        const dx = x - this.dragStartX;
        this.dragStartX = x;
        this.previewYaw += dx * 0.015;
        this.runnerMesh.rotation.y = this.previewYaw;
      }
    };

    const onEnd = (x, y) => {
      this.isDraggingPreview = false;
      if (this.state !== 'PLAYING') return;
      const dx = x - touchStartX;
      const dy = y - touchStartY;
      if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.moveLane(dx > 0 ? 1 : -1);
      } else {
        if (dy < 0) this.jump();
        else this.roll();
      }
    };

    this.canvas.addEventListener('pointerdown', (e) => onStart(e.clientX, e.clientY));
    this.canvas.addEventListener('pointermove', (e) => onMove(e.clientX));
    this.canvas.addEventListener('pointerup', (e) => onEnd(e.clientX, e.clientY));

    window.addEventListener('resize', () => {
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.camera.aspect = window.innerWidth / window.innerHeight;
      if (this.state === 'CUSTOMIZING') this._setCustomizerCamera();
      else if (this.state !== 'BUSTED') this._setRunCamera();
      this.camera.updateProjectionMatrix();
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SnooSurfersGame();
});
