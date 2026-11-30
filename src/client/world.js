import * as THREE from 'three';
import {
  LANES, TRACK_CHUNK_LENGTH, NUM_CHUNKS,
  TRAIN_HEIGHT, TRAIN_LENGTH, LOW_BARRIER_HEIGHT
} from './constants.js';

export class SubwayWorld {
  constructor(scene) {
    this.scene = scene;
    this.chunks = [];
    this.obstacles = [];
    this.upvotes = [];
    this.powerups = [];
    this.spawnCursorZ = -34;

    this._initMaterials();
    this._initEnvironment();
  }

  _initMaterials() {
    this.matBed = new THREE.MeshLambertMaterial({ color: '#64748b' });
    this.matSleeper = new THREE.MeshLambertMaterial({ color: '#334155' });
    this.matRail = new THREE.MeshLambertMaterial({ color: '#e2e8f0' });
    this.matCurb = new THREE.MeshLambertMaterial({ color: '#cbd5e1' });
    this.matGantry = new THREE.MeshLambertMaterial({ color: '#1e293b' });
    this.matBarrierRed = new THREE.MeshLambertMaterial({ color: '#ef4444' });
    this.matBarrierWhite = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    this.matTrainBody = new THREE.MeshLambertMaterial({ color: '#f8fafc' });
    this.matTrainStripe = new THREE.MeshLambertMaterial({ color: '#0d9488' });
    this.matTrainRoof = new THREE.MeshLambertMaterial({ color: '#94a3b8' });

    this.matHopperBlue = new THREE.MeshLambertMaterial({ color: '#3b82f6' });
    this.matHopperDarkBlue = new THREE.MeshLambertMaterial({ color: '#1d4ed8' });
    this.matHopperSand = new THREE.MeshLambertMaterial({ color: '#c8a96e' });

    this.matUpvote = new THREE.MeshLambertMaterial({ color: '#ff4500' });
    this.matPowerup = new THREE.MeshBasicMaterial({ color: '#facc15' });

    const shape = new THREE.Shape();
    shape.moveTo(0, 0.36);
    shape.lineTo(0.32, 0.02);
    shape.lineTo(0.14, 0.02);
    shape.lineTo(0.14, -0.34);
    shape.lineTo(-0.14, -0.34);
    shape.lineTo(-0.14, 0.02);
    shape.lineTo(-0.32, 0.02);
    shape.closePath();
    this.upvoteGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
    this.upvoteGeo.center();
  }

  _initEnvironment() {
    const buildingColors = ['#38bdf8', '#fb7185', '#facc15', '#a78bfa', '#34d399', '#fb923c'];

    for (let i = 0; i < NUM_CHUNKS; i++) {
      const group = new THREE.Group();
      const zCenter = -i * TRACK_CHUNK_LENGTH;
      group.position.z = zCenter;

      const bed = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.4, TRACK_CHUNK_LENGTH), this.matBed);
      bed.position.y = -0.2;
      group.add(bed);

      [-5.8, 5.8].forEach((xSide) => {
        const walk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, TRACK_CHUNK_LENGTH), this.matCurb);
        walk.position.set(xSide, 0.22, 0);
        group.add(walk);
      });

      LANES.forEach((laneX) => {
        [-0.58, 0.58].forEach((offset) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, TRACK_CHUNK_LENGTH), this.matRail);
          rail.position.set(laneX + offset, 0.07, 0);
          group.add(rail);
        });

        for (let s = -TRACK_CHUNK_LENGTH / 2 + 1; s < TRACK_CHUNK_LENGTH / 2; s += 2.0) {
          const sleeper = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.42), this.matSleeper);
          sleeper.position.set(laneX, 0.03, s);
          group.add(sleeper);
        }
      });

      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.4, 0.32), this.matGantry);
      leftPost.position.set(-4.9, 3.2, 0);
      const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.4, 0.32), this.matGantry);
      rightPost.position.set(4.9, 3.2, 0);
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.32, 0.32), this.matGantry);
      crossBeam.position.set(0, 6.3, 0);
      group.add(leftPost, rightPost, crossBeam);

      [-9.2, 9.2].forEach((bx, idx) => {
        const bHeight = 8 + ((i + idx) % 4) * 2.5;
        const bMat = new THREE.MeshLambertMaterial({
          color: buildingColors[(i * 2 + idx) % buildingColors.length]
        });
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(4.2, bHeight, TRACK_CHUNK_LENGTH - 2), bMat);
        bldg.position.set(bx, bHeight / 2, 0);
        group.add(bldg);

        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.24, 3.2, 6),
          new THREE.MeshLambertMaterial({ color: '#92400e' })
        );
        trunk.position.set(bx > 0 ? 5.6 : -5.6, 2.1, 6);
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(1.3, 1.4, 6),
          new THREE.MeshLambertMaterial({ color: '#22c55e' })
        );
        crown.position.set(bx > 0 ? 5.6 : -5.6, 3.9, 6);
        group.add(trunk, crown);
      });

      this.scene.add(group);
      this.chunks.push(group);
    }
  }

  reset() {
    this.obstacles.forEach((o) => this.scene.remove(o.mesh));
    this.upvotes.forEach((u) => this.scene.remove(u.mesh));
    this.powerups.forEach((p) => this.scene.remove(p.mesh));
    this.obstacles = [];
    this.upvotes = [];
    this.powerups = [];
    this.spawnCursorZ = -32;

    for (let i = 0; i < NUM_CHUNKS; i++) {
      this.chunks[i].position.z = -i * TRACK_CHUNK_LENGTH;
    }

    while (this.spawnCursorZ > -185) {
      this._spawnWave();
    }
  }

  /**
   * Open-top sloped blue freight hopper ramp car:
   * - Front entry at localZ = +halfLen (y = 0.02)
   * - Linear incline up to localZ = -halfLen + 1.8 (y = TRAIN_HEIGHT)
   * - Flat top deck from localZ = -halfLen + 1.8 to -halfLen (y = TRAIN_HEIGHT)
   */
  _buildRampTrainCar() {
    const group = new THREE.Group();
    const halfLen = TRAIN_LENGTH / 2;
    const flatStartX = halfLen - 1.8;
    const wallThickness = 0.16;
    const carWidth = 2.18;
    const innerWidth = carWidth - wallThickness * 2;

    const sandShape = new THREE.Shape();
    sandShape.moveTo(-halfLen, 0);
    sandShape.lineTo(halfLen, 0);
    sandShape.lineTo(halfLen, TRAIN_HEIGHT);
    sandShape.lineTo(flatStartX, TRAIN_HEIGHT);
    sandShape.lineTo(-halfLen, 0.02);
    sandShape.closePath();

    const sandGeo = new THREE.ExtrudeGeometry(sandShape, { depth: innerWidth, bevelEnabled: false });
    sandGeo.rotateY(Math.PI / 2); // Maps shape X -> -localZ
    sandGeo.translate(-innerWidth / 2, 0, 0);
    group.add(new THREE.Mesh(sandGeo, this.matHopperSand));

    [-carWidth / 2 + wallThickness / 2, carWidth / 2 - wallThickness / 2].forEach((wx) => {
      const sideWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness, TRAIN_HEIGHT + 0.12, TRAIN_LENGTH - 0.3),
        this.matHopperBlue
      );
      sideWall.position.set(wx, (TRAIN_HEIGHT + 0.12) / 2, -0.15);
      group.add(sideWall);

      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(wallThickness + 0.06, 0.12, TRAIN_LENGTH - 0.25),
        this.matHopperDarkBlue
      );
      topRail.position.set(wx, TRAIN_HEIGHT + 0.14, -0.15);
      group.add(topRail);
    });

    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(carWidth, TRAIN_HEIGHT + 0.12, 0.2),
      this.matHopperBlue
    );
    rearWall.position.set(0, (TRAIN_HEIGHT + 0.12) / 2, -halfLen + 0.1);
    group.add(rearWall);

    [-halfLen + 1.8, halfLen - 1.8].forEach((wz) => {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 1.6), this.matGantry);
      bogie.position.set(0, 0.13, wz);
      group.add(bogie);
    });

    return group;
  }

  _buildTrainMesh(isMoving = false) {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, TRAIN_HEIGHT - 0.15, TRAIN_LENGTH),
      isMoving ? new THREE.MeshLambertMaterial({ color: '#fef2f2' }) : this.matTrainBody
    );
    body.position.y = (TRAIN_HEIGHT - 0.15) / 2;
    group.add(body);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.36, TRAIN_LENGTH + 0.04),
      isMoving ? this.matBarrierRed : this.matTrainStripe
    );
    stripe.position.y = 1.05;
    group.add(stripe);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.16, TRAIN_LENGTH - 0.2),
      this.matTrainRoof
    );
    roof.position.y = TRAIN_HEIGHT - 0.06;
    group.add(roof);

    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.75, 0.1),
      new THREE.MeshBasicMaterial({ color: '#1e293b' })
    );
    glass.position.set(0, 1.85, TRAIN_LENGTH / 2 + 0.03);
    group.add(glass);

    [-0.65, 0.65].forEach((hx) => {
      const light = new THREE.Mesh(
        new THREE.CircleGeometry(0.18, 10),
        new THREE.MeshBasicMaterial({ color: isMoving ? '#facc15' : '#e2e8f0' })
      );
      light.position.set(hx, 0.65, TRAIN_LENGTH / 2 + 0.05);
      group.add(light);
    });

    return group;
  }

  _buildBarrierMesh(isHigh = false) {
    const group = new THREE.Group();
    [-0.95, 0.95].forEach((px) => {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, isHigh ? 2.45 : LOW_BARRIER_HEIGHT, 0.16),
        this.matGantry
      );
      post.position.set(px, (isHigh ? 2.45 : LOW_BARRIER_HEIGHT) / 2, 0);
      group.add(post);
    });

    const board = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.55, 0.18), this.matBarrierRed);
    board.position.y = isHigh ? 1.85 : 0.65;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.2), this.matBarrierWhite);
    stripe.position.y = isHigh ? 1.85 : 0.65;
    group.add(board, stripe);
    return group;
  }

  _spawnUpvoteLine(laneIndex, zStart, count = 5, baseY = 0.85, arcHeight = 0) {
    const x = LANES[laneIndex];
    for (let i = 0; i < count; i++) {
      const t = count > 1 ? i / (count - 1) : 0;
      const y = baseY + Math.sin(t * Math.PI) * arcHeight;
      const z = zStart - i * 2.3;
      const mesh = new THREE.Mesh(this.upvoteGeo, this.matUpvote);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.upvotes.push({ mesh, lane: laneIndex, collected: false });
    }
  }

  _spawnRampUpvoteLine(laneIndex, zCenter, count = 5) {
    const x = LANES[laneIndex];
    const halfLen = TRAIN_LENGTH / 2;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const z = (zCenter + halfLen - 0.8) - t * (TRAIN_LENGTH - 1.4);
      const y = 0.85 + t * TRAIN_HEIGHT;
      const mesh = new THREE.Mesh(this.upvoteGeo, this.matUpvote);
      mesh.position.set(x, y, z);
      this.scene.add(mesh);
      this.upvotes.push({ mesh, lane: laneIndex, collected: false });
    }
  }

  _spawnWave() {
    const z = this.spawnCursorZ;
    const pattern = Math.floor(Math.random() * 6);

    if (pattern === 0) {
      const rampLane = Math.floor(Math.random() * 3);
      const otherLane = (rampLane + 1) % 3;

      const rampCar = this._buildRampTrainCar();
      rampCar.position.set(LANES[rampLane], 0, z);
      this.scene.add(rampCar);
      this.obstacles.push({ type: 'RAMP_TRAIN', speed: 0, lane: rampLane, mesh: rampCar, halfLen: TRAIN_LENGTH / 2 });
      this._spawnRampUpvoteLine(rampLane, z, 5);

      const barMesh = this._buildBarrierMesh(false);
      barMesh.position.set(LANES[otherLane], 0, z + 2);
      this.scene.add(barMesh);
      this.obstacles.push({ type: 'LOW_BARRIER', lane: otherLane, mesh: barMesh, halfLen: 0.45 });
      this._spawnUpvoteLine(otherLane, z + 5, 4, 0.85, 1.25);
    } else if (pattern === 1) {
      const openLane = Math.floor(Math.random() * 3);
      for (let lane = 0; lane < 3; lane++) {
        if (lane === openLane) {
          const highBar = this._buildBarrierMesh(true);
          highBar.position.set(LANES[lane], 0, z);
          this.scene.add(highBar);
          this.obstacles.push({ type: 'HIGH_BARRIER', lane, mesh: highBar, halfLen: 0.45 });
          this._spawnUpvoteLine(lane, z + 4, 5, 0.7, 0);
        } else {
          const isMoving = Math.random() < 0.45;
          const train = this._buildTrainMesh(isMoving);
          train.position.set(LANES[lane], 0, z);
          this.scene.add(train);
          this.obstacles.push({ type: 'TRAIN', speed: isMoving ? 9.0 : 0, lane, mesh: train, halfLen: TRAIN_LENGTH / 2 });
        }
      }
    } else if (pattern === 2) {
      const lane = Math.floor(Math.random() * 3);
      const rampCar = this._buildRampTrainCar();
      rampCar.position.set(LANES[lane], 0, z);
      this.scene.add(rampCar);
      this.obstacles.push({ type: 'RAMP_TRAIN', speed: 0, lane, mesh: rampCar, halfLen: TRAIN_LENGTH / 2 });
      this._spawnRampUpvoteLine(lane, z, 4);

      const z2 = z - TRAIN_LENGTH - 3.6;
      const train2 = this._buildTrainMesh(false);
      train2.position.set(LANES[lane], 0, z2);
      this.scene.add(train2);
      this.obstacles.push({ type: 'TRAIN', speed: 0, lane, mesh: train2, halfLen: TRAIN_LENGTH / 2 });
      this._spawnUpvoteLine(lane, z - TRAIN_LENGTH / 2 + 1.0, 4, TRAIN_HEIGHT + 0.9, 1.35);
    } else if (pattern === 3) {
      const rampLane = Math.floor(Math.random() * 2);
      const nextLane = rampLane + 1;

      const rampCar = this._buildRampTrainCar();
      rampCar.position.set(LANES[rampLane], 0, z);
      this.scene.add(rampCar);
      this.obstacles.push({ type: 'RAMP_TRAIN', speed: 0, lane: rampLane, mesh: rampCar, halfLen: TRAIN_LENGTH / 2 });
      this._spawnRampUpvoteLine(rampLane, z, 4);

      const z2 = z - TRAIN_LENGTH - 2.6;
      const train2 = this._buildTrainMesh(false);
      train2.position.set(LANES[nextLane], 0, z2);
      this.scene.add(train2);
      this.obstacles.push({ type: 'TRAIN', speed: 0, lane: nextLane, mesh: train2, halfLen: TRAIN_LENGTH / 2 });
      this._spawnUpvoteLine(nextLane, z2 + 4, 4, TRAIN_HEIGHT + 0.75, 0);
    } else if (pattern === 4) {
      for (let lane = 0; lane < 3; lane++) {
        const isHigh = lane % 2 === 1;
        const bar = this._buildBarrierMesh(isHigh);
        bar.position.set(LANES[lane], 0, z - lane * 4.5);
        this.scene.add(bar);
        this.obstacles.push({ type: isHigh ? 'HIGH_BARRIER' : 'LOW_BARRIER', lane, mesh: bar, halfLen: 0.45 });
      }
      this._spawnUpvoteLine(0, z + 4, 4, 0.85, 1.25);
    } else {
      const trainLane = Math.floor(Math.random() * 3);
      const powerLane = (trainLane + 2) % 3;

      const train = this._buildTrainMesh(true);
      train.position.set(LANES[trainLane], 0, z - 6);
      this.scene.add(train);
      this.obstacles.push({ type: 'TRAIN', speed: 10.5, lane: trainLane, mesh: train, halfLen: TRAIN_LENGTH / 2 });

      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), this.matPowerup);
      orb.position.set(LANES[powerLane], 1.1, z);
      this.scene.add(orb);
      this.powerups.push({ mesh: orb, lane: powerLane, collected: false });
      this._spawnUpvoteLine(powerLane, z - 2.5, 5, 0.85, 0);
    }

    this.spawnCursorZ -= 29;
  }

  update(dt, forwardSpeed, time, magnetActive, playerPos) {
    const dz = forwardSpeed * dt;

    for (const chunk of this.chunks) {
      chunk.position.z += dz;
      if (chunk.position.z > TRACK_CHUNK_LENGTH) {
        chunk.position.z -= TRACK_CHUNK_LENGTH * NUM_CHUNKS;
      }
    }

    this.spawnCursorZ += dz;
    while (this.spawnCursorZ > -185) {
      this._spawnWave();
    }

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.mesh.position.z += (forwardSpeed + (obs.speed || 0)) * dt;
      if (obs.mesh.position.z - obs.halfLen > 18) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    for (let i = this.upvotes.length - 1; i >= 0; i--) {
      const up = this.upvotes[i];
      up.mesh.position.z += dz;
      up.mesh.rotation.y = time * 3.5;

      if (magnetActive && !up.collected && up.mesh.position.z > -22 && up.mesh.position.z < 4) {
        up.mesh.position.lerp(playerPos, Math.min(1, dt * 11));
      }

      if (up.collected || up.mesh.position.z > 14) {
        this.scene.remove(up.mesh);
        this.upvotes.splice(i, 1);
      }
    }

    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pw = this.powerups[i];
      pw.mesh.position.z += dz;
      pw.mesh.rotation.y = time * 4;
      if (pw.collected || pw.mesh.position.z > 14) {
        this.scene.remove(pw.mesh);
        this.powerups.splice(i, 1);
      }
    }
  }
}
