import * as THREE from 'three';

export function buildSnooCharacter(config, isGiantChaser = false) {
  const root = new THREE.Group();
  const bodyColor = isGiantChaser ? '#ffffff' : (config.body || '#ffffff');
  const eyeColor = isGiantChaser ? '#ff4500' : (config.eye || '#ff4500');
  const hatType = isGiantChaser ? 'antenna' : (config.hat || 'antenna');
  const outfitType = isGiantChaser ? 'classic' : (config.outfit || 'classic');

  const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });
  const darkMat = new THREE.MeshLambertMaterial({ color: '#1e293b' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.45, 6, 12), bodyMat);
  torso.position.y = 0.82;
  root.add(torso);

  if (outfitType === 'hoodie') {
    const hoodie = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 0.44, 6, 12),
      new THREE.MeshLambertMaterial({ color: '#ff4500' })
    );
    hoodie.position.y = 0.83;
    root.add(hoodie);
  } else if (outfitType === 'suit') {
    const suit = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.445, 0.44, 6, 12),
      new THREE.MeshLambertMaterial({ color: '#0f172a' })
    );
    suit.position.y = 0.83;
    root.add(suit);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.08), new THREE.MeshBasicMaterial({ color: '#ff4500' }));
    tie.position.set(0, 0.85, 0.42);
    root.add(tie);
  } else if (outfitType === 'armor') {
    const chest = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.62, 0.72),
      new THREE.MeshLambertMaterial({ color: '#334155' })
    );
    chest.position.y = 0.88;
    root.add(chest);
  } else if (outfitType === 'cape') {
    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.92, 0.08),
      new THREE.MeshLambertMaterial({ color: '#dc2626' })
    );
    cape.position.set(0, 0.82, -0.44);
    cape.rotation.x = 0.18;
    root.add(cape);
    root.userData.cape = cape;
  }

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.56;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), bodyMat);
  head.scale.set(1.18, 0.92, 1.0);
  headGroup.add(head);

  const earGeo = new THREE.SphereGeometry(0.17, 10, 10);
  const leftEar = new THREE.Mesh(earGeo, bodyMat);
  leftEar.position.set(-0.62, 0.12, 0);
  const rightEar = new THREE.Mesh(earGeo, bodyMat);
  rightEar.position.set(0.62, 0.12, 0);
  headGroup.add(leftEar, rightEar);

  const eyeGeo = new THREE.SphereGeometry(0.11, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.23, 0.05, 0.51);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.23, 0.05, 0.51);
  headGroup.add(leftEye, rightEye);

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.032, 6, 14, Math.PI),
    darkMat
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.1, 0.52);
  headGroup.add(smile);

  if (hatType === 'antenna') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), darkMat);
    stem.position.set(0.06, 0.62, 0);
    stem.rotation.z = -0.35;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bodyMat);
    tip.position.set(0.18, 0.78, 0);
    headGroup.add(stem, tip);
  } else if (hatType === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshLambertMaterial({ color: '#ef4444' })
    );
    beanie.scale.set(1.18, 0.95, 1.02);
    beanie.position.y = 0.06;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshLambertMaterial({ color: '#ffffff' }));
    pom.position.y = 0.62;
    headGroup.add(beanie, pom);
  } else if (hatType === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 18, Math.PI), darkMat);
    const cupGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12);
    cupGeo.rotateZ(Math.PI / 2);
    const cupMat = new THREE.MeshLambertMaterial({ color: '#ff4500' });
    const lCup = new THREE.Mesh(cupGeo, cupMat);
    lCup.position.set(-0.66, 0.06, 0);
    const rCup = new THREE.Mesh(cupGeo, cupMat);
    rCup.position.set(0.66, 0.06, 0);
    headGroup.add(band, lCup, rCup);
  } else if (hatType === 'crown') {
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.26, 0.24, 8),
      new THREE.MeshLambertMaterial({ color: '#facc15' })
    );
    crown.position.y = 0.58;
    headGroup.add(crown);
  } else if (hatType === 'tophat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 16), darkMat);
    brim.position.y = 0.52;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.45, 16), darkMat);
    top.position.y = 0.74;
    headGroup.add(brim, top);
  } else if (hatType === 'horns') {
    const hornGeo = new THREE.ConeGeometry(0.1, 0.35, 8);
    const hornMat = new THREE.MeshLambertMaterial({ color: '#dc2626' });
    const lHorn = new THREE.Mesh(hornGeo, hornMat);
    lHorn.position.set(-0.34, 0.54, 0.05);
    lHorn.rotation.z = 0.35;
    const rHorn = new THREE.Mesh(hornGeo, hornMat);
    rHorn.position.set(0.34, 0.54, 0.05);
    rHorn.rotation.z = -0.35;
    headGroup.add(lHorn, rHorn);
  } else if (hatType === 'visor') {
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.26, 0.32),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    visor.position.set(0, 0.06, 0.45);
    headGroup.add(visor);
  }

  root.add(headGroup);

  const limbGeo = new THREE.CapsuleGeometry(0.12, 0.34, 4, 8);
  const leftArm = new THREE.Mesh(limbGeo, bodyMat);
  leftArm.position.set(-0.56, 0.85, 0);
  const rightArm = new THREE.Mesh(limbGeo, bodyMat);
  rightArm.position.set(0.56, 0.85, 0);

  const leftLeg = new THREE.Mesh(limbGeo, bodyMat);
  leftLeg.position.set(-0.22, 0.3, 0);
  const rightLeg = new THREE.Mesh(limbGeo, bodyMat);
  rightLeg.position.set(0.22, 0.3, 0);

  root.add(leftArm, rightArm, leftLeg, rightLeg);
  root.userData.parts = { headGroup, leftArm, rightArm, leftLeg, rightLeg };

  const scale = isGiantChaser ? 1.18 : 0.72;
  root.scale.setScalar(scale);

  return root;
}

export function buildRedditDog() {
  const dog = new THREE.Group();
  const furMat = new THREE.MeshLambertMaterial({ color: '#f8fafc' });
  const earMat = new THREE.MeshLambertMaterial({ color: '#cbd5e1' });
  const collarMat = new THREE.MeshLambertMaterial({ color: '#dc2626' });
  const tagMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#ff4500' });
  const noseMat = new THREE.MeshBasicMaterial({ color: '#1e293b' });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.46, 6, 10), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.44, 0);
  dog.add(body);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 6, 14), collarMat);
  collar.position.set(0, 0.52, 0.26);
  collar.rotation.x = 0.25;
  const tag = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), tagMat);
  tag.position.set(0, 0.34, 0.36);
  dog.add(collar, tag);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0.36);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), furMat);
  headGroup.add(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), furMat);
  snout.position.set(0, -0.04, 0.24);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), noseMat);
  nose.position.set(0, 0.02, 0.35);
  headGroup.add(snout, nose);

  const earGeo = new THREE.ConeGeometry(0.08, 0.22, 6);
  const leftEar = new THREE.Mesh(earGeo, earMat);
  leftEar.position.set(-0.17, 0.24, -0.02);
  leftEar.rotation.z = 0.28;
  const rightEar = new THREE.Mesh(earGeo, earMat);
  rightEar.position.set(0.17, 0.24, -0.02);
  rightEar.rotation.z = -0.28;
  headGroup.add(leftEar, rightEar);

  const eyeGeo = new THREE.SphereGeometry(0.045, 8, 8);
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.11, 0.06, 0.23);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  rEye.position.set(0.11, 0.06, 0.23);
  headGroup.add(lEye, rEye);

  const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), noseMat);
  antStem.position.set(0.03, 0.3, 0);
  antStem.rotation.z = -0.35;
  const antBall = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), furMat);
  antBall.position.set(0.08, 0.38, 0);
  headGroup.add(antStem, antBall);

  dog.add(headGroup);

  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), furMat);
  tail.position.set(0, 0.56, -0.38);
  tail.rotation.x = -0.65;
  dog.add(tail);

  const legGeo = new THREE.CapsuleGeometry(0.065, 0.22, 4, 6);
  const fl = new THREE.Mesh(legGeo, furMat);
  fl.position.set(-0.14, 0.18, 0.22);
  const fr = new THREE.Mesh(legGeo, furMat);
  fr.position.set(0.14, 0.18, 0.22);
  const bl = new THREE.Mesh(legGeo, furMat);
  bl.position.set(-0.14, 0.18, -0.22);
  const br = new THREE.Mesh(legGeo, furMat);
  br.position.set(0.14, 0.18, -0.22);
  dog.add(fl, fr, bl, br);

  dog.userData.parts = { headGroup, tail, fl, fr, bl, br };
  dog.scale.setScalar(0.68);
  return dog;
}

export function animateRedditDog(dog, time, speedFactor = 1, isBusted = false) {
  const { headGroup, tail, fl, fr, bl, br } = dog.userData.parts;
  tail.rotation.z = Math.sin(time * 18) * 0.55;

  if (isBusted) {
    const hop = Math.abs(Math.sin(time * 9)) * 0.16;
    dog.position.y = hop;
    headGroup.rotation.x = -0.32 + Math.sin(time * 14) * 0.12;
    fl.rotation.x = -0.35;
    fr.rotation.x = -0.35;
    bl.rotation.x = 0.25;
    br.rotation.x = 0.25;
    return;
  }

  headGroup.rotation.x = 0;
  const gallop = Math.sin(time * 16 * speedFactor) * 0.95;
  fl.rotation.x = gallop;
  fr.rotation.x = gallop * 0.85;
  bl.rotation.x = -gallop;
  br.rotation.x = -gallop * 0.85;
  dog.position.y = Math.abs(Math.cos(time * 16 * speedFactor)) * 0.09;
}

export function animateSnoo(mesh, time, speedFactor = 1, isJumping = false, isRolling = false) {
  const { headGroup, leftArm, rightArm, leftLeg, rightLeg } = mesh.userData.parts;
  if (isRolling) {
    mesh.scale.y = 0.38;
    return;
  }
  const baseScale = mesh.userData.baseScale || mesh.scale.x;
  mesh.scale.y = baseScale;

  leftArm.rotation.z = 0;
  rightArm.rotation.z = 0;
  headGroup.rotation.x = 0;

  if (isJumping) {
    leftLeg.rotation.x = 0.55;
    rightLeg.rotation.x = -0.45;
    leftArm.rotation.x = -0.8;
    rightArm.rotation.x = -0.8;
    return;
  }

  const swing = Math.sin(time * 13 * speedFactor) * 0.85;
  leftLeg.rotation.x = swing;
  rightLeg.rotation.x = -swing;
  leftArm.rotation.x = -swing * 0.9;
  rightArm.rotation.x = swing * 0.9;
  headGroup.rotation.z = Math.sin(time * 6.5 * speedFactor) * 0.06;
  if (mesh.userData.cape) {
    mesh.userData.cape.rotation.x = 0.25 + Math.sin(time * 15) * 0.12;
  }
}

export function animateBustedScene(runnerMesh, chaserMesh, dogMesh, time) {
  const rParts = runnerMesh.userData.parts;
  const cParts = chaserMesh.userData.parts;

  runnerMesh.scale.y = runnerMesh.userData.baseScale || 0.72;
  rParts.leftLeg.rotation.x = 0.12;
  rParts.rightLeg.rotation.x = -0.12;
  rParts.leftArm.rotation.x = 0.2;
  rParts.rightArm.rotation.x = 0.2;
  rParts.headGroup.rotation.x = 0.22;
  rParts.headGroup.rotation.z = Math.sin(time * 10) * 0.08;

  chaserMesh.scale.y = chaserMesh.userData.baseScale || 1.18;
  cParts.leftLeg.rotation.x = 0;
  cParts.rightLeg.rotation.x = 0;
  cParts.leftArm.rotation.x = -0.15;
  cParts.leftArm.rotation.z = 0.25;
  cParts.rightArm.rotation.x = -1.15 + Math.sin(time * 12) * 0.14;
  cParts.rightArm.rotation.z = -0.35;
  cParts.headGroup.rotation.x = 0.14;
  cParts.headGroup.rotation.z = Math.sin(time * 8) * 0.1;

  animateRedditDog(dogMesh, time, 1, true);
}
