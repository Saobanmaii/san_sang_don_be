import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GenderTheme, PoseSequence3D } from '../types';
import { soundEngine } from '../utils/sound';

interface Baby3DViewerProps {
  sequence: PoseSequence3D;
  stepIndex: number;
  onSelectStep: (index: number, enterLoopMode: boolean) => void;
  playMode: 'sequence' | 'loop_step';
  onPlayModeChange: (mode: 'sequence' | 'loop_step') => void;
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  stuckStepIds: string[];
  gender: GenderTheme;
  highlightZone?: string | null;
  nightMode?: boolean;
  isActive?: boolean;
}

/** Bỏ tiền tố kiểu SOS ("B1: ", "Bước 2: ") để 3D gọi là nhịp chuyển động, không trùng thẻ bước của SOS. */
function stripStepPrefix(label: string): string {
  return label.replace(/^\s*(?:B|Bước\s*)\d+\s*[:.\-–]\s*/i, '');
}

const UP_Y = new THREE.Vector3(0, 1, 0);
const UPPER_LEN = 0.34;
const FORE_LEN = 0.32;
const MAX_WRIST_BEND_RAD = THREE.MathUtils.degToRad(44);

type FingerMode = 'relaxed' | 'cup' | 'heel_blow' | 'two_fingers' | 'flat';
type ContactType = 'palm' | 'heel' | 'fingertips';

interface FingerChain {
  prox: THREE.Group;
  mid: THREE.Group;
  dist: THREE.Group;
  baseSplayZ: number;
}

interface DirectIKAdultArm {
  group: THREE.Group;
  upperSeg: THREE.Group;
  foreSeg: THREE.Group;
  handGroup: THREE.Group;
  thumbProx: THREE.Group;
  thumbDist: THREE.Group;
  fingers: [FingerChain, FingerChain, FingerChain, FingerChain]; // index, middle, ring, pinky
  mirror: -1 | 1;
}

interface ArmIKTarget {
  visible: boolean;
  shoulder: [number, number, number];
  contact: [number, number, number];
  contactType?: ContactType;
  elbowPole: [number, number, number];
  fingerDir: [number, number, number];
  palmNormal: [number, number, number];
  fingerMode?: FingerMode;
}

interface ArmIKState {
  initialized: boolean;
  shoulder: THREE.Vector3;
  contact: THREE.Vector3;
  elbowPole: THREE.Vector3;
  fingerDir: THREE.Vector3;
  palmNormal: THREE.Vector3;
  fingerCur: number[];
  thumbCur: [number, number];
}

function createArmIKState(): ArmIKState {
  return {
    initialized: false,
    shoulder: new THREE.Vector3(),
    contact: new THREE.Vector3(),
    elbowPole: new THREE.Vector3(),
    fingerDir: new THREE.Vector3(0, 1, 0),
    palmNormal: new THREE.Vector3(0, 0, 1),
    fingerCur: [0.18, 0.24, 0.16, 0.18, 0.24, 0.16, 0.22, 0.28, 0.18, 0.26, 0.32, 0.20],
    thumbCur: [0.22, 0.22],
  };
}

/** Tạo alphaMap mềm ở đầu vai để bắp tay tan mượt vào nền, không bao giờ có đầu cắt lơ lửng */
function createShoulderFadeAlphaMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Three.js flipY=true: đáy canvas (y=256) tương ứng v=0 (đầu vai), đỉnh canvas (y=0) là v=1 (khuỷu tay)
    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0.0, '#000000');
    grad.addColorStop(0.12, '#3a3a3a');
    grad.addColorStop(0.32, '#ffffff');
    grad.addColorStop(1.0, '#ffffff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildThreePhalanxFinger(
  skinMat: THREE.Material,
  xOffset: number,
  yOffset: number,
  baseSplayZ: number,
  lengths: [number, number, number],
  radii: [number, number, number]
): FingerChain {
  const [l1, l2, l3] = lengths;
  const [r1, r2, r3] = radii;

  const prox = new THREE.Group();
  prox.position.set(xOffset, yOffset, 0.002);
  prox.rotation.z = baseSplayZ;

  // Khớp MCP mềm
  const mcp = new THREE.Mesh(new THREE.SphereGeometry(r1 * 1.04, 12, 10), skinMat);
  prox.add(mcp);

  const seg1 = new THREE.Mesh(
    new THREE.CapsuleGeometry(r1 * 0.94, Math.max(0.004, l1 - r1 * 1.4), 6, 12),
    skinMat
  );
  seg1.position.set(0, l1 * 0.5, 0);
  prox.add(seg1);

  const mid = new THREE.Group();
  mid.position.set(0, l1, 0);
  const pip = new THREE.Mesh(new THREE.SphereGeometry(r2 * 1.02, 10, 8), skinMat);
  mid.add(pip);

  const seg2 = new THREE.Mesh(
    new THREE.CapsuleGeometry(r2 * 0.94, Math.max(0.003, l2 - r2 * 1.3), 6, 12),
    skinMat
  );
  seg2.position.set(0, l2 * 0.5, 0);
  mid.add(seg2);
  prox.add(mid);

  const dist = new THREE.Group();
  dist.position.set(0, l2, 0);
  const dip = new THREE.Mesh(new THREE.SphereGeometry(r3 * 1.02, 10, 8), skinMat);
  dist.add(dip);

  const seg3 = new THREE.Mesh(
    new THREE.CapsuleGeometry(r3 * 0.92, Math.max(0.002, l3 - r3 * 1.2), 6, 12),
    skinMat
  );
  seg3.position.set(0, l3 * 0.5, 0);
  dist.add(seg3);
  mid.add(dist);

  return { prox, mid, dist, baseSplayZ };
}

/**
 * Dựng cánh tay người lớn 2 khúc giải phẫu tự nhiên:
 * - Bắp tay (upperSeg): LatheGeometry ôm cơ vai–bắp tay + tay áo mềm có alpha fade ở đầu vai (0 -> UPPER_LEN)
 * - Cẳng tay (foreSeg): Khớp khuỷu mượt + cổ tay áo xắn nhẹ + cẳng tay da thon oval về cổ tay (0 -> FORE_LEN)
 * - Bàn tay (handGroup): Lòng bàn tay hơi khum + gò ngón cái (thenar) + cạnh bàn tay + 5 ngón đa đốt linh hoạt
 */
function createDirectIKAdultArm(
  sleeveUpperMat: THREE.Material,
  sleeveForeMat: THREE.Material,
  cuffMat: THREE.Material,
  skinMat: THREE.Material,
  side: 'left' | 'right'
): DirectIKAdultArm {
  const mirror: -1 | 1 = side === 'left' ? -1 : 1;
  const group = new THREE.Group();

  // 1. KHÚC BẮP TAY TRÊN (LatheGeometry mềm, đầu vai fade mượt)
  const upperSeg = new THREE.Group();
  const upperProfile = [
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.052, UPPER_LEN * 0.14),
    new THREE.Vector2(0.056, UPPER_LEN * 0.30),
    new THREE.Vector2(0.053, UPPER_LEN * 0.52),
    new THREE.Vector2(0.048, UPPER_LEN * 0.76),
    new THREE.Vector2(0.044, UPPER_LEN * 0.92),
    new THREE.Vector2(0.042, UPPER_LEN),
  ];
  const upperMesh = new THREE.Mesh(new THREE.LatheGeometry(upperProfile, 24), sleeveUpperMat);
  upperMesh.scale.set(1.02, 1, 0.92);
  upperSeg.add(upperMesh);
  group.add(upperSeg);

  // 2. KHÚC CẲNG TAY (Khuỷu áo liền mạch -> cổ tay áo xắn nhẹ -> cẳng tay da thon giải phẫu)
  const foreSeg = new THREE.Group();
  const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.042, 20, 16), sleeveForeMat);
  elbowCap.scale.set(1.02, 1, 0.92);
  foreSeg.add(elbowCap);

  const sleeveForeProfile = [
    new THREE.Vector2(0.042, 0.0),
    new THREE.Vector2(0.044, 0.036),
    new THREE.Vector2(0.0465, 0.068),
    new THREE.Vector2(0.045, 0.080),
    new THREE.Vector2(0.040, 0.082),
  ];
  const sleeveForeMesh = new THREE.Mesh(new THREE.LatheGeometry(sleeveForeProfile, 24), sleeveForeMat);
  sleeveForeMesh.scale.set(1.04, 1, 0.90);
  foreSeg.add(sleeveForeMesh);

  // Viền cổ tay áo mềm ôm sát (thay thế vòng torus nổi cứng trước đây)
  const cuffProfile = [
    new THREE.Vector2(0.039, 0.075),
    new THREE.Vector2(0.044, 0.080),
    new THREE.Vector2(0.043, 0.090),
    new THREE.Vector2(0.038, 0.092),
  ];
  const cuffMesh = new THREE.Mesh(new THREE.LatheGeometry(cuffProfile, 24), cuffMat);
  cuffMesh.scale.set(1.05, 1, 0.89);
  foreSeg.add(cuffMesh);

  const foreSkinProfile = [
    new THREE.Vector2(0.038, 0.082),
    new THREE.Vector2(0.0405, 0.125),
    new THREE.Vector2(0.0365, 0.185),
    new THREE.Vector2(0.031, 0.248),
    new THREE.Vector2(0.0265, 0.295),
    new THREE.Vector2(0.025, FORE_LEN),
  ];
  const foreSkinMesh = new THREE.Mesh(new THREE.LatheGeometry(foreSkinProfile, 24), skinMat);
  foreSkinMesh.scale.set(1.12, 1.0, 0.78);
  foreSeg.add(foreSkinMesh);
  group.add(foreSeg);

  // 3. CỔ TAY & BÀN TAY 5 NGÓN ĐIÊU KHẮC (+Y = hướng ngón tay, +Z = lòng bàn tay)
  const handGroup = new THREE.Group();

  const wristBridge = new THREE.Mesh(new THREE.SphereGeometry(0.0255, 16, 14), skinMat);
  wristBridge.scale.set(1.12, 0.88, 0.76);
  handGroup.add(wristBridge);

  // Lòng bàn tay hơi khum tự nhiên
  const palmMesh = new THREE.Mesh(new THREE.SphereGeometry(0.050, 24, 20), skinMat);
  palmMesh.scale.set(0.86, 1.02, 0.34);
  palmMesh.position.set(0, 0.049, 0.002);
  palmMesh.rotation.x = -0.05;
  handGroup.add(palmMesh);

  // Đệm khớp gốc ngón tay (MCP ridge) nối mượt bàn tay sang 4 ngón
  const knuckleRidge = new THREE.Mesh(new THREE.SphereGeometry(0.037, 18, 14), skinMat);
  knuckleRidge.scale.set(1.08, 0.34, 0.42);
  knuckleRidge.position.set(0.002 * mirror, 0.086, 0.002);
  handGroup.add(knuckleRidge);

  // Gò ngón cái (thenar eminence) & cạnh ngoài lòng bàn tay (hypothenar)
  const thenarPad = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 14), skinMat);
  thenarPad.scale.set(0.95, 1.30, 0.72);
  thenarPad.position.set(0.026 * mirror, 0.035, 0.010);
  handGroup.add(thenarPad);

  const hypothenarPad = new THREE.Mesh(new THREE.SphereGeometry(0.020, 16, 14), skinMat);
  hypothenarPad.scale.set(0.75, 1.38, 0.68);
  hypothenarPad.position.set(-0.027 * mirror, 0.043, 0.008);
  handGroup.add(hypothenarPad);

  // Ngón cái 2 đốt đối diện tự nhiên
  const thumbBase = new THREE.Group();
  thumbBase.position.set(0.035 * mirror, 0.035, 0.011);
  thumbBase.rotation.set(0.18, -0.34 * mirror, -0.54 * mirror);

  const thumbProx = new THREE.Group();
  const thumbSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.016, 6, 12), skinMat);
  thumbSeg1.position.set(0, 0.014, 0);
  thumbProx.add(thumbSeg1);

  const thumbDist = new THREE.Group();
  thumbDist.position.set(0, 0.027, 0);
  const thumbJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0098, 10, 8), skinMat);
  thumbDist.add(thumbJoint);
  const thumbSeg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0092, 0.012, 6, 12), skinMat);
  thumbSeg2.position.set(0, 0.011, 0);
  thumbDist.add(thumbSeg2);
  thumbProx.add(thumbDist);
  thumbBase.add(thumbProx);
  handGroup.add(thumbBase);

  // 4 ngón tay 3 đốt (Trỏ, Giữa, Áp út, Út) khít tự nhiên
  const indexFinger = buildThreePhalanxFinger(
    skinMat,
    0.028 * mirror,
    0.087,
    -0.045 * mirror,
    [0.031, 0.020, 0.015],
    [0.0094, 0.0084, 0.0074]
  );
  const middleFinger = buildThreePhalanxFinger(
    skinMat,
    0.010 * mirror,
    0.091,
    -0.01 * mirror,
    [0.034, 0.022, 0.016],
    [0.0097, 0.0086, 0.0075]
  );
  const ringFinger = buildThreePhalanxFinger(
    skinMat,
    -0.009 * mirror,
    0.088,
    0.02 * mirror,
    [0.031, 0.020, 0.015],
    [0.0092, 0.0081, 0.0071]
  );
  const pinkyFinger = buildThreePhalanxFinger(
    skinMat,
    -0.026 * mirror,
    0.081,
    0.055 * mirror,
    [0.025, 0.016, 0.013],
    [0.0083, 0.0074, 0.0065]
  );

  handGroup.add(indexFinger.prox, middleFinger.prox, ringFinger.prox, pinkyFinger.prox);
  group.add(handGroup);

  return {
    group,
    upperSeg,
    foreSeg,
    handGroup,
    thumbProx,
    thumbDist,
    fingers: [indexFinger, middleFinger, ringFinger, pinkyFinger],
    mirror,
  };
}

const FINGER_PROFILES: Record<FingerMode, { fingers: readonly number[]; thumb: readonly [number, number] }> = {
  cup: {
    fingers: [0.28, 0.40, 0.24, 0.30, 0.42, 0.26, 0.34, 0.44, 0.28, 0.38, 0.46, 0.30],
    thumb: [0.34, 0.28],
  },
  heel_blow: {
    fingers: [-0.14, 0.14, 0.10, -0.14, 0.14, 0.10, -0.10, 0.16, 0.12, -0.06, 0.18, 0.14],
    thumb: [0.12, 0.10],
  },
  two_fingers: {
    fingers: [0.04, 0.06, 0.04, 0.04, 0.06, 0.04, 1.25, 1.35, 0.92, 1.30, 1.38, 0.95],
    thumb: [0.82, 0.65],
  },
  flat: {
    fingers: [0.05, 0.08, 0.05, 0.05, 0.08, 0.05, 0.08, 0.10, 0.06, 0.10, 0.12, 0.08],
    thumb: [0.14, 0.12],
  },
  relaxed: {
    fingers: [0.16, 0.22, 0.14, 0.18, 0.24, 0.16, 0.22, 0.28, 0.18, 0.26, 0.32, 0.20],
    thumb: [0.24, 0.20],
  },
};

function getTargetFingerProfile(mode: FingerMode) {
  return FINGER_PROFILES[mode] ?? FINGER_PROFILES.relaxed;
}

// Reusable scratch objects để không tạo rác GC mỗi frame
const _S = new THREE.Vector3();
const _C = new THREE.Vector3();
const _P = new THREE.Vector3();
const _F = new THREE.Vector3();
const _N = new THREE.Vector3();
const _W = new THREE.Vector3();
const _E = new THREE.Vector3();
const _sw = new THREE.Vector3();
const _u = new THREE.Vector3();
const _poleVec = new THREE.Vector3();
const _perp = new THREE.Vector3();
const _upperVec = new THREE.Vector3();
const _foreVec = new THREE.Vector3();
const _xAxis = new THREE.Vector3();
const _rotMat = new THREE.Matrix4();
const _clampAxis = new THREE.Vector3();
const _clampQuat = new THREE.Quaternion();

function computeElbow(
  S: THREE.Vector3,
  W: THREE.Vector3,
  P: THREE.Vector3,
  outE: THREE.Vector3
) {
  _sw.subVectors(W, S);
  const rawDist = _sw.length();
  const maxReach = UPPER_LEN + FORE_LEN - 0.012;
  const minReach = Math.abs(UPPER_LEN - FORE_LEN) + 0.05;
  const clampedDist = Math.min(maxReach, Math.max(minReach, rawDist));

  if (rawDist > 1e-5) {
    _u.copy(_sw).divideScalar(rawDist);
  } else {
    _u.set(0, -1, 0);
  }

  // Kẹp cổ tay về mặt cầu maxReach thay vì kéo giãn méo cánh tay
  if (rawDist > maxReach) {
    W.copy(S).addScaledVector(_u, maxReach);
  } else if (rawDist < minReach) {
    W.copy(S).addScaledVector(_u, minReach);
  }

  const a = (UPPER_LEN * UPPER_LEN - FORE_LEN * FORE_LEN + clampedDist * clampedDist) / (2 * clampedDist);
  const h = Math.sqrt(Math.max(0, UPPER_LEN * UPPER_LEN - a * a));

  _poleVec.subVectors(P, S);
  const dot = _poleVec.dot(_u);
  _perp.copy(_poleVec).addScaledVector(_u, -dot);
  if (_perp.lengthSq() < 1e-5) {
    _perp.set(0, -1, 0);
  } else {
    _perp.normalize();
  }

  outE.copy(S).addScaledVector(_u, a).addScaledVector(_perp, h);
}

/**
 * Giải bài toán Two-Bone IK neo theo điểm chạm thực tế (tâm lòng bàn tay / gót tay / đầu 2 ngón),
 * tự kẹp tầm với (không kéo giãn cao su) và kẹp góc gập cổ tay <= 44° để khớp tay luôn tự nhiên.
 */
function solveAndPlaceArmIK(arm: DirectIKAdultArm, state: ArmIKState, cfg: ArmIKTarget, lerpAlpha: number) {
  arm.group.visible = cfg.visible;
  if (!cfg.visible) {
    state.initialized = false;
    return;
  }

  const alpha = state.initialized ? lerpAlpha : 1.0;
  if (!state.initialized) {
    state.shoulder.set(...cfg.shoulder);
    state.contact.set(...cfg.contact);
    state.elbowPole.set(...cfg.elbowPole);
    state.fingerDir.set(...cfg.fingerDir).normalize();
    state.palmNormal.set(...cfg.palmNormal).normalize();
    state.initialized = true;
  } else {
    state.shoulder.lerp(_S.set(...cfg.shoulder), alpha);
    state.contact.lerp(_C.set(...cfg.contact), alpha);
    state.elbowPole.lerp(_P.set(...cfg.elbowPole), alpha);
    _F.set(...cfg.fingerDir).normalize();
    state.fingerDir.lerp(_F, alpha);
    if (state.fingerDir.lengthSq() < 1e-6) state.fingerDir.copy(_F);
    else state.fingerDir.normalize();
    _N.set(...cfg.palmNormal).normalize();
    state.palmNormal.lerp(_N, alpha);
    if (state.palmNormal.lengthSq() < 1e-6) state.palmNormal.copy(_N);
    else state.palmNormal.normalize();
  }

  const contactType = cfg.contactType ?? 'palm';
  const contactOffset = contactType === 'fingertips' ? 0.145 : contactType === 'heel' ? 0.024 : 0.062;

  _S.copy(state.shoulder);
  _C.copy(state.contact);
  _P.copy(state.elbowPole);
  _F.copy(state.fingerDir).normalize();
  _N.copy(state.palmNormal);

  // Trực chuẩn hóa palmNormal theo fingerDir (chống suy biến khi _F song song trục Y)
  _N.addScaledVector(_F, -_N.dot(_F));
  if (_N.lengthSq() < 1e-5) {
    if (Math.abs(_F.y) < 0.9) _N.set(0, 1, 0);
    else _N.set(0, 0, 1);
    _N.addScaledVector(_F, -_N.dot(_F)).normalize();
  } else {
    _N.normalize();
  }

  // Tính cổ tay từ điểm chạm & lặp 2 vòng kẹp góc cổ tay <= 44°
  for (let pass = 0; pass < 2; pass++) {
    _W.copy(_C).addScaledVector(_F, -contactOffset);
    computeElbow(_S, _W, _P, _E);

    _foreVec.subVectors(_W, _E);
    if (_foreVec.lengthSq() > 1e-6) {
      _foreVec.normalize();
      const cosAngle = THREE.MathUtils.clamp(_foreVec.dot(_F), -1, 1);
      const bendAngle = Math.acos(cosAngle);
      if (bendAngle > MAX_WRIST_BEND_RAD) {
        _clampAxis.crossVectors(_foreVec, _F);
        if (_clampAxis.lengthSq() > 1e-6) {
          _clampAxis.normalize();
          _clampQuat.setFromAxisAngle(_clampAxis, MAX_WRIST_BEND_RAD);
          _F.copy(_foreVec).applyQuaternion(_clampQuat).normalize();
          _N.addScaledVector(_F, -_N.dot(_F));
          if (_N.lengthSq() > 1e-5) _N.normalize();
        }
      }
    }
  }

  _W.copy(_C).addScaledVector(_F, -contactOffset);
  computeElbow(_S, _W, _P, _E);

  // Đặt Khúc 1: S -> E (giữ nguyên tỉ lệ lathe, không kéo giãn)
  _upperVec.subVectors(_E, _S).normalize();
  arm.upperSeg.position.copy(_S);
  arm.upperSeg.quaternion.setFromUnitVectors(UP_Y, _upperVec);
  arm.upperSeg.scale.set(1, 1, 1);

  // Đặt Khúc 2: E -> W
  _foreVec.subVectors(_W, _E).normalize();
  arm.foreSeg.position.copy(_E);
  arm.foreSeg.quaternion.setFromUnitVectors(UP_Y, _foreVec);
  arm.foreSeg.scale.set(1, 1, 1);

  // Đặt Bàn tay tại W với cơ sở trực chuẩn (det = +1)
  arm.handGroup.position.copy(_W);
  _xAxis.crossVectors(_F, _N).normalize();
  _rotMat.makeBasis(_xAxis, _F, _N);
  arm.handGroup.quaternion.setFromRotationMatrix(_rotMat);

  // Nội suy mượt góc gập 5 ngón tay
  const fm = cfg.fingerMode ?? 'relaxed';
  const targetF = getTargetFingerProfile(fm);
  const fAlpha = Math.min(1, alpha * 1.35);

  for (let i = 0; i < 4; i++) {
    const f = arm.fingers[i];
    const base = i * 3;
    state.fingerCur[base] = THREE.MathUtils.lerp(state.fingerCur[base], targetF.fingers[base], fAlpha);
    state.fingerCur[base + 1] = THREE.MathUtils.lerp(state.fingerCur[base + 1], targetF.fingers[base + 1], fAlpha);
    state.fingerCur[base + 2] = THREE.MathUtils.lerp(state.fingerCur[base + 2], targetF.fingers[base + 2], fAlpha);

    f.prox.rotation.x = state.fingerCur[base];
    f.mid.rotation.x = state.fingerCur[base + 1];
    f.dist.rotation.x = state.fingerCur[base + 2];
    // Khi chế độ 2 ngón ấn ngực, khép sát ngón trỏ và ngón giữa song song nhau
    f.prox.rotation.z = fm === 'two_fingers' && i < 2 ? 0 : f.baseSplayZ;
  }

  state.thumbCur[0] = THREE.MathUtils.lerp(state.thumbCur[0], targetF.thumb[0], fAlpha);
  state.thumbCur[1] = THREE.MathUtils.lerp(state.thumbCur[1], targetF.thumb[1], fAlpha);
  arm.thumbProx.rotation.x = state.thumbCur[0];
  arm.thumbDist.rotation.x = state.thumbCur[1];
}

export const Baby3DViewer: React.FC<Baby3DViewerProps> = ({
  sequence,
  stepIndex,
  onSelectStep,
  playMode,
  onPlayModeChange,
  isPlaying,
  onPlayingChange,
  stuckStepIds,
  gender,
  highlightZone,
  nightMode = false,
  isActive = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCamPosRef = useRef<THREE.Vector3 | null>(null);
  const loopControlRef = useRef<{ setRunning: (running: boolean) => void } | null>(null);

  const [loading, setLoading] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [soundOn, setSoundOn] = useState(false);
  const [stepProgress, setStepProgress] = useState(0);
  const [activeBeat, setActiveBeat] = useState(0);

  const currentStep = sequence.steps[stepIndex] ?? sequence.steps[0];

  const stepRef = useRef(currentStep);
  const genderRef = useRef(gender);
  const highlightRef = useRef(highlightZone);
  const autoRotateRef = useRef(autoRotate);
  const isActiveRef = useRef(isActive);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const progressRef = useRef(stepProgress);

  stepRef.current = currentStep;
  genderRef.current = gender;
  highlightRef.current = highlightZone;
  autoRotateRef.current = autoRotate;
  isActiveRef.current = isActive;
  isPlayingRef.current = isPlaying;
  speedRef.current = speed;
  progressRef.current = stepProgress;

  useEffect(() => {
    loopControlRef.current?.setRunning(isActive);
  }, [isActive]);

  useEffect(() => {
    setStepProgress(0);
    setActiveBeat(0);
  }, [sequence.id, stepIndex]);

  useEffect(() => {
    if (!isPlaying || !isActive) return;
    let lastTs = performance.now();
    let localProgress = progressRef.current;

    const id = window.setInterval(() => {
      const now = performance.now();
      const dtSec = Math.min(0.12, (now - lastTs) / 1000);
      lastTs = now;

      const dur = Math.max(2.5, stepRef.current.durationSec);
      localProgress += (dtSec * speedRef.current) / dur;

      if (localProgress >= 1) {
        if (playMode === 'sequence') {
          localProgress = 0;
          const nextIdx = (stepIndex + 1) % sequence.steps.length;
          onSelectStep(nextIdx, false);
        } else {
          localProgress = 0;
        }
      }
      setStepProgress(localProgress);
    }, 45);

    return () => window.clearInterval(id);
  }, [isPlaying, isActive, playMode, stepIndex, sequence.steps.length, onSelectStep]);

  useEffect(() => {
    if (!isPlaying || !isActive || currentStep.rhythmCount <= 0 || currentStep.rhythmBpm <= 0) {
      setActiveBeat(0);
      return;
    }
    const intervalMs = Math.round(((60 / currentStep.rhythmBpm) * 1000) / speed);
    let beat = 0;
    const tick = () => {
      beat = (beat % currentStep.rhythmCount) + 1;
      setActiveBeat(beat);
      if (soundOn) {
        soundEngine.playSoftBeat(beat === currentStep.rhythmCount);
      }
    };
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, isActive, currentStep.id, currentStep.rhythmCount, currentStep.rhythmBpm, speed, soundOn]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(1.18, 0.68, 1.76);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setLoading(false);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 1.0;
    controls.maxDistance = 3.5;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.target.set(0, 0.01, 0);
    controls.addEventListener('start', () => {
      targetCamPosRef.current = null;
    });
    controlsRef.current = controls;

    // Ánh sáng studio ấm mềm 3 điểm tôn da tay và em bé tự nhiên
    scene.add(new THREE.HemisphereLight(0xfffaf4, 0xd8eaf6, 1.35));
    const keyLight = new THREE.DirectionalLight(0xfff5ec, 1.25);
    keyLight.position.set(2.2, 3.6, 2.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xd2eaf9, 0.78);
    fillLight.position.set(-2.3, 1.4, -1.8);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffe6f0, 0.45);
    rimLight.position.set(0.2, -1.6, 1.8);
    scene.add(rimLight);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xeb8db5,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.80, 64), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = -0.42;
    scene.add(ringMesh);

    const discMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.75, 64),
      new THREE.MeshBasicMaterial({ color: 0xa8d1e7, transparent: true, opacity: 0.12 })
    );
    discMesh.rotation.x = -Math.PI / 2;
    discMesh.position.y = -0.43;
    scene.add(discMesh);

    const assembly = new THREE.Group();
    scene.add(assembly);

    const babyPivot = new THREE.Group();
    assembly.add(babyPivot);

    // Vật liệu tay người lớn đồng bộ 2 bên (cardigan pastel ấm + fade mượt đầu vai + da tay tự nhiên)
    const shoulderFadeMap = createShoulderFadeAlphaMap();
    const sleeveUpperMat = new THREE.MeshStandardMaterial({
      color: 0xeae1d8,
      roughness: 0.76,
      transparent: true,
      alphaMap: shoulderFadeMap,
      side: THREE.FrontSide,
    });
    const sleeveForeMat = new THREE.MeshStandardMaterial({
      color: 0xeae1d8,
      roughness: 0.76,
    });
    const cuffMat = new THREE.MeshStandardMaterial({
      color: 0xfcf7f1,
      roughness: 0.8,
    });
    const skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4c8b2,
      roughness: 0.56,
      metalness: 0.0,
      sheen: 0.24,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffe4d6),
    });

    const leftArm = createDirectIKAdultArm(sleeveUpperMat, sleeveForeMat, cuffMat, skinMat, 'left');
    const rightArm = createDirectIKAdultArm(sleeveUpperMat, sleeveForeMat, cuffMat, skinMat, 'right');
    assembly.add(leftArm.group);
    assembly.add(rightArm.group);

    const leftArmState = createArmIKState();
    const rightArmState = createArmIKState();

    // Đệm vai/ngực bố mẹ bán trong suốt dành riêng cho tư thế Vỗ ợ hơi (bé tựa ngực bố mẹ, không bay lơ lửng)
    const parentCushionMat = new THREE.MeshStandardMaterial({
      color: 0xf2e7dd,
      roughness: 0.85,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const parentCushion = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.24, 12, 20), parentCushionMat);
    parentCushion.rotation.z = Math.PI / 2;
    parentCushion.scale.set(0.68, 1.0, 1.32);
    parentCushion.position.set(-0.08, -0.175, -0.02);
    parentCushion.visible = false;
    assembly.add(parentCushion);

    // Vòng mũi tên xoay chiều kim đồng hồ cho bài Xoa bụng
    const massageRing = new THREE.Mesh(
      new THREE.RingGeometry(0.062, 0.080, 40, 1, 0, Math.PI * 1.65),
      new THREE.MeshBasicMaterial({
        color: 0x5ea5cc,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.68,
      })
    );
    massageRing.rotation.x = -Math.PI / 2;
    massageRing.position.set(0.03, 0.125, 0);
    massageRing.visible = false;
    assembly.add(massageRing);

    const hotspotGroup = new THREE.Group();
    const hotspotCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 18, 18),
      new THREE.MeshBasicMaterial({ color: 0xeb8db5, transparent: true, opacity: 0.88 })
    );
    const hotspotHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.046, 0.078, 32),
      new THREE.MeshBasicMaterial({
        color: 0xeb8db5,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.52,
      })
    );
    hotspotHalo.rotation.x = -Math.PI / 2;
    hotspotGroup.add(hotspotCore, hotspotHalo);
    assembly.add(hotspotGroup);

    // Cũi gỗ pastel an toàn
    const cribGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xf7e7d3, roughness: 0.65 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 0.82), mattressMat);
    mattress.position.set(0, -0.2, 0);
    cribGroup.add(mattress);

    const frameRails: [number, number, number, number, number, number][] = [
      [0, 0.28, 0.43, 1.44, 0.05, 0.05],
      [0, 0.28, -0.43, 1.44, 0.05, 0.05],
      [0.7, 0.28, 0, 0.05, 0.05, 0.9],
      [-0.7, 0.28, 0, 0.05, 0.05, 0.9],
      [0, -0.25, 0.43, 1.44, 0.06, 0.05],
      [0, -0.25, -0.43, 1.44, 0.06, 0.05],
    ];
    for (const [x, y, z, sx, sy, sz] of frameRails) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), woodMat);
      bar.position.set(x, y, z);
      cribGroup.add(bar);
    }
    for (let x = -0.62; x <= 0.62; x += 0.155) {
      for (const z of [-0.43, 0.43]) {
        const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.54, 10), woodMat);
        slat.position.set(x, 0.02, z);
        cribGroup.add(slat);
      }
    }
    cribGroup.visible = false;
    scene.add(cribGroup);

    // Thảm êm phẳng
    const matMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.68, 0.05, 48),
      new THREE.MeshStandardMaterial({ color: 0xeef7fc, roughness: 0.85 })
    );
    matMesh.scale.set(1.12, 1, 0.82);
    matMesh.position.set(0, -0.155, 0);
    matMesh.visible = false;
    scene.add(matMesh);

    const matBorder = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.018, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0xf6cadc, roughness: 0.75 })
    );
    matBorder.rotation.x = Math.PI / 2;
    matBorder.scale.set(1.12, 0.82, 1);
    matBorder.position.set(0, -0.14, 0);
    matBorder.visible = false;
    scene.add(matBorder);

    const babyBones: Record<string, { obj: THREE.Object3D; restQ: THREE.Quaternion }> = {};
    const trackedBoneNames = [
      'upperleg01_L',
      'lowerleg01_L',
      'lowerleg02_L',
      'foot_L',
      'upperleg01_R',
      'lowerleg01_R',
      'lowerleg02_R',
      'foot_R',
      'pelvis_L',
      'pelvis_R',
      'neck01',
      'neck02',
      'head',
      'jaw',
      'spine01',
      'spine02',
      'spine03',
      'upperarm01_L',
      'lowerarm01_L',
      'upperarm01_R',
      'lowerarm01_R',
      'clavicle_L',
      'clavicle_R',
      'eye_L',
      'eye_R',
      'orbicularis03_L',
      'orbicularis04_L',
      'orbicularis03_R',
      'orbicularis04_R',
      'wrist_L',
      'wrist_R',
      ...(['L', 'R'] as const).flatMap((s) =>
        [2, 3, 4, 5].flatMap((i) => [`finger${i}-1_${s}`, `finger${i}-2_${s}`])
      ),
    ];
    // Tên xương ngón dựng sẵn 1 lần (không tạo chuỗi mỗi frame)
    const fingerNames = {
      L: [2, 3, 4, 5].flatMap((i) => [`finger${i}-1_L`, `finger${i}-2_L`]),
      R: [2, 3, 4, 5].flatMap((i) => [`finger${i}-1_R`, `finger${i}-2_R`]),
    };

    const buildFallbackBaby = () => {
      const fb = new THREE.Group();
      const torso = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.12, 0.34, 12, 20),
        new THREE.MeshStandardMaterial({ color: 0xd4eefc, roughness: 0.7 })
      );
      torso.rotation.z = Math.PI / 2;
      fb.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), skinMat);
      head.position.set(-0.32, 0.02, 0);
      fb.add(head);
      const diaper = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 20), mattressMat);
      diaper.position.set(0.14, 0, 0);
      fb.add(diaper);
      babyPivot.add(fb);
    };

    let skeletonRoot: THREE.Object3D | null = null;

    const loader = new GLTFLoader();
    loader.load(
      '/models/baby.glb',
      (gltf) => {
        const root = gltf.scene;
        // Node 'root' của skeleton: hệ quy chiếu giải phẫu (+X trái bé, +Y đầu, +Z mặt/bụng)
        skeletonRoot = gltf.scene.getObjectByName('root') ?? gltf.scene;

        root.traverse((obj) => {
          // restQ giữ nguyên bản của baby.glb (không nhân thêm xoay local lên xương đã bị roll)
          if (trackedBoneNames.includes(obj.name)) {
            babyBones[obj.name] = { obj, restQ: obj.quaternion.clone() };
          }
          if ((obj as THREE.Mesh).isMesh) {
            (obj as THREE.Mesh).frustumCulled = false;
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 1.02 / Math.max(size.x, size.y, size.z, 0.001);
        root.scale.setScalar(scale);

        const aligner = new THREE.Group();
        aligner.add(root);
        root.rotation.order = 'YXZ';
        root.rotation.z = Math.PI / 2;
        root.rotation.x = -Math.PI / 2;

        aligner.updateMatrixWorld(true);
        const centeredBox = new THREE.Box3().setFromObject(aligner);
        const center = new THREE.Vector3();
        centeredBox.getCenter(center);
        root.position.sub(center);

        // Tã vải pastel bo gọn ôm trọn cạp eo và mông bé tự nhiên
        const diaper = new THREE.Mesh(
          new THREE.SphereGeometry(0.126, 24, 20),
          new THREE.MeshStandardMaterial({ color: 0xfffcf8, roughness: 0.88 })
        );
        diaper.scale.set(1.06, 0.96, 1.12);
        diaper.position.set(0.122, -0.014, 0);
        aligner.add(diaper);

        babyPivot.add(aligner);
        setLoading(false);
      },
      undefined,
      () => {
        buildFallbackBaby();
        setLoading(false);
      }
    );

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const _boneEuler = new THREE.Euler();
    const _boneQuat = new THREE.Quaternion();
    const applyBoneDelta = (name: string, ax: number, ay: number, az: number) => {
      const b = babyBones[name];
      if (!b) return;
      _boneQuat.setFromEuler(_boneEuler.set(ax, ay, az));
      b.obj.quaternion.copy(b.restQ).multiply(_boneQuat);
    };

    // Xoay xương theo hệ `root` (không phụ thuộc bone roll). Phải gọi cha trước con.
    const _qRoot = new THREE.Quaternion();
    const _qParent = new THREE.Quaternion();
    const _qParentInRoot = new THREE.Quaternion();
    const _qParentInv = new THREE.Quaternion();
    const _qDelta = new THREE.Quaternion();
    // Tổng quát: xoay xương theo hệ tham chiếu bất kỳ (refWorldQ = quaternion thế giới của hệ đó)
    const rotateBoneInRefSpace = (name: string, refWorldQ: THREE.Quaternion, rotInRef: THREE.Quaternion) => {
      const b = babyBones[name];
      if (!b || !b.obj.parent) return;
      b.obj.parent.getWorldQuaternion(_qParent);
      _qParentInRoot.copy(refWorldQ).invert().multiply(_qParent);
      _qParentInv.copy(_qParentInRoot).invert();
      _qDelta.copy(_qParentInv).multiply(rotInRef).multiply(_qParentInRoot);
      b.obj.quaternion.copy(_qDelta).multiply(b.restQ);
      b.obj.updateMatrixWorld(true);
    };
    const rotateBoneInRootSpace = (name: string, rotInRoot: THREE.Quaternion) => {
      if (!skeletonRoot) return;
      skeletonRoot.getWorldQuaternion(_qRoot);
      rotateBoneInRefSpace(name, _qRoot, rotInRoot);
    };
    // Hệ `head`: trục giải phẫu của root (+X trái, +Y lên, +Z trước mặt) nhưng đi theo chuyển động của xương head
    // => frame = headWorld * headRestInRoot^-1 (ở dáng nghỉ trùng đúng hệ root, miễn nhiễm bone roll của special05).
    const _qHead = new THREE.Quaternion();
    const _qHeadRef = new THREE.Quaternion();
    const _qHeadRestInv = new THREE.Quaternion();
    let headRestCaptured = false;
    const captureHeadRest = () => {
      const h = babyBones['head'];
      if (headRestCaptured || !h || !skeletonRoot) return;
      skeletonRoot.getWorldQuaternion(_qRoot);
      h.obj.getWorldQuaternion(_qHead);
      _qHeadRestInv.copy(_qRoot).invert().multiply(_qHead).invert();
      headRestCaptured = true;
    };
    const rotateBoneInHeadSpace = (name: string, rotInHead: THREE.Quaternion) => {
      const h = babyBones['head'];
      if (!h || !headRestCaptured) return;
      h.obj.getWorldQuaternion(_qHead);
      _qHeadRef.copy(_qHead).multiply(_qHeadRestInv);
      rotateBoneInRefSpace(name, _qHeadRef, rotInHead);
    };
    const applyHeadDelta = (name: string, x: number, y: number, z: number) => {
      _anatQuat.setFromEuler(_anatEuler.set(x, y, z, 'XYZ'));
      rotateBoneInHeadSpace(name, _anatQuat);
    };
    // flex: X (âm = ra trước +Z, dương = ra sau -Z), twist: Y, abduct: Z (dương đưa chi ra +X)
    const _anatEuler = new THREE.Euler();
    const _anatQuat = new THREE.Quaternion();
    const applyAnatomicalDelta = (name: string, flex: number, twist: number, abduct: number) => {
      _anatQuat.setFromEuler(_anatEuler.set(flex, twist, abduct, 'XYZ'));
      rotateBoneInRootSpace(name, _anatQuat);
    };
    // Tay: khép dọc thân (abduct trái âm, phải dương), khuỷu gập về ngực
    // fL/fR: dao động nhẹ riêng từng tay (cựa quậy), cộng vào bắp tay và (x1.5) khuỷu
    const poseArms = (
      upperFlex: number,
      upperAbduct: number,
      elbowFlex: number,
      upperTwist = 0,
      fL = 0,
      fR = 0
    ) => {
      applyAnatomicalDelta('upperarm01_L', upperFlex + fL, -upperTwist, -upperAbduct);
      // Khuỷu kẹp <= -0.06 để biên độ lớn không bao giờ bẻ ngược khớp
      applyAnatomicalDelta('lowerarm01_L', Math.min(-0.06, elbowFlex + fL * 1.5), 0, 0);
      applyAnatomicalDelta('upperarm01_R', upperFlex + fR, upperTwist, upperAbduct);
      applyAnatomicalDelta('lowerarm01_R', Math.min(-0.06, elbowFlex + fR * 1.5), 0, 0);
    };
    // Bàn tay nắm hờ: gập nhẹ 2 đốt các ngón 2..5 quanh trục X local của xương (đổi dấu FINGER_CURL_SIGN nếu ngón cong ngược)
    const FINGER_CURL_SIGN = 1;
    const curlFingers = (side: 'L' | 'R', curl: number) => {
      const names = fingerNames[side];
      const c = Math.min(0.55, curl) * FINGER_CURL_SIGN;
      for (let i = 0; i < names.length; i++) applyBoneDelta(names[i], c, 0, 0);
    };
    // Chân: hông flex âm = gập ra bụng; gối flex dương = gập ra sau (sinh lý)
    const poseLeg = (side: 'L' | 'R', hipFlex: number, abduct: number, kneeFlex: number) => {
      const s = side === 'L' ? 1 : -1;
      applyAnatomicalDelta(`upperleg01_${side}`, hipFlex, 0, s * abduct);
      applyAnatomicalDelta(`lowerleg01_${side}`, Math.max(0, kneeFlex), 0, 0);
    };

    const _boneTmp = new THREE.Vector3();
    const getBonePos = (name: string, fallback: [number, number, number]): [number, number, number] => {
      const b = babyBones[name];
      if (!b) return fallback;
      b.obj.getWorldPosition(_boneTmp);
      assembly.worldToLocal(_boneTmp);
      return [_boneTmp.x, _boneTmp.y, _boneTmp.z];
    };

    // Đổi tọa độ WORLD thẳng đứng -> hệ `assembly` (đã nghiêng theo tiltDeg); ghi vào tuple dựng sẵn, không cấp phát mới
    const _wtaV = new THREE.Vector3();
    const worldToAssembly = (
      wx: number,
      wy: number,
      wz: number,
      out: [number, number, number]
    ): [number, number, number] => {
      _wtaV.set(wx, wy, wz);
      assembly.worldToLocal(_wtaV);
      out[0] = _wtaV.x;
      out[1] = _wtaV.y;
      out[2] = _wtaV.z;
      return out;
    };
    const tupShL: [number, number, number] = [0, 0, 0];
    const tupElL: [number, number, number] = [0, 0, 0];
    const tupShR: [number, number, number] = [0, 0, 0];
    const tupElR: [number, number, number] = [0, 0, 0];

    let rafId = 0;
    let running = false;
    let animTime = 0;
    let lastFrameTime = performance.now();

    const animate = () => {
      if (!running) return;
      rafId = window.requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min(0.06, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      const playing = isPlayingRef.current;
      const spd = speedRef.current;
      if (playing) {
        animTime += dt * spd;
      }

      const st = stepRef.current;
      const curGender = genderRef.current;
      const hl = highlightRef.current || st.hotspotZone;
      const prog = progressRef.current;

      // Hai tay áo ĐỒNG BỘ 1 tông cardigan pastel ấm nhẹ (không còn 2 màu xanh-hồng lệch tông!)
      const sleeveHex = curGender === 'BOY' ? 0xdbe9f4 : curGender === 'GIRL' ? 0xf3e1ea : 0xebe2d9;
      sleeveUpperMat.color.set(sleeveHex);
      sleeveForeMat.color.set(sleeveHex);
      parentCushionMat.color.set(sleeveHex);
      ringMat.color.set(curGender === 'BOY' ? 0xa8d1e7 : 0xeb8db5);

      const mode = st.poseMode;
      const isCrib = mode === 'safe_crib';
      const usesMat =
        mode === 'side_recovery' ||
        mode === 'seizure_watch' ||
        mode === 'bicycle_legs' ||
        mode === 'belly_massage' ||
        mode === 'tummy_time' ||
        mode === 'spitup_tilt';
      const isFlip = mode === 'flip_supine';
      const isCradle = mode === 'cradle_hold';

      cribGroup.visible = isCrib;
      matMesh.visible = usesMat;
      matBorder.visible = usesMat;
      parentCushion.visible = mode === 'burp_shoulder';
      massageRing.visible = mode === 'belly_massage';
      if (massageRing.visible) {
        massageRing.rotation.z = -animTime * 2.2;
      }

      // Reset xương bé về restQ rồi áp dáng co gối sơ sinh tự nhiên (không duỗi thẳng cứng đơ)
      for (const b of Object.values(babyBones)) {
        b.obj.quaternion.copy(b.restQ);
      }

      skeletonRoot?.updateMatrixWorld(true);

      captureHeadRest();

      // ============ NEWBORN LIFE ANIMATION (không cấp phát đối tượng mới trong vòng lặp) ============
      const t = animTime;
      const isChoke = mode === 'prone_hold' || mode === 'back_blow' || mode === 'flip_supine' || mode === 'chest_thrust';
      const isSeizure = mode === 'seizure_watch';
      const isBeatMode = mode === 'back_blow' || mode === 'chest_thrust' || mode === 'burp_shoulder';
      const lifeBeat = Math.abs(Math.sin(t * ((st.rhythmBpm || 60) / 60) * Math.PI));
      // Phản xạ đàn hồi đúng khoảnh khắc tay chạm (lifeBeat ~ 0) ở B2 vỗ lưng & B4 ấn ngực
      const impact = mode === 'back_blow' || mode === 'chest_thrust' ? Math.pow(1 - lifeBeat, 4) : 0;
      // Nhịp nhún mềm khi vỗ ợ hơi
      const burpPat = mode === 'burp_shoulder' ? Math.pow(1 - lifeBeat, 3) : 0;
      // Mức cựa quậy: bế/xoa bụng/nghiêng tự nhiên; ngủ trong cũi rất nhẹ (sặc sữa & vỗ ợ hơi có biên độ riêng ở Lớp 4)
      const fid = mode === 'cradle_hold' || mode === 'belly_massage' || mode === 'spitup_tilt' ? 1 : isCrib ? 0.15 : 0;
      const tremL = isSeizure ? Math.sin(t * 16) * 0.045 : 0;
      const tremR = isSeizure ? Math.sin(t * 16 + 1.1) * 0.045 : 0;

      // Lớp 1: hô hấp (ngủ: chậm & sâu; thức: nhanh & nhẹ; sặc sữa: thở gấp rõ rệt)
      const breathV = Math.sin(t * (isCrib ? 1.6 : isChoke ? 4.4 : 2.6));
      const breath02 = breathV * (isCrib ? 0.036 : isChoke ? 0.046 : 0.032);
      const breath03 = breathV * (isCrib ? 0.022 : isChoke ? 0.028 : 0.018);
      const clav = breathV * (isChoke ? 0.045 : 0.028) + impact * 0.05;

      // Dáng nền theo bài (hệ root: hông flex âm = ra bụng, gối flex dương = ra sau)
      let armFlex = 0.04;
      let armAbd = 0.48;
      let armElbow = -0.26;
      let armTwist = 0.42;
      let hipL = -0.24;
      let hipR = -0.24;
      let abdL = 0.10;
      let abdR = 0.10;
      let kneeL = 0.34;
      let kneeR = 0.34;
      let footL = 0;
      let footR = 0;
      let spine3 = 0;
      let neck1 = 0;
      let neck2 = 0;
      let headP = 0;
      let headY = 0;
      let gazeBiasY = 0;

      // Lớp 3: đầu & cổ mềm (bất đối xứng, nhiều tần số)
      let hp = 0;
      let hy = 0;
      let hr = 0;
      if (mode === 'cradle_hold' || mode === 'bicycle_legs' || mode === 'belly_massage' || mode === 'spitup_tilt') {
        hy = Math.sin(t * 0.7) * 0.10 + Math.sin(t * 1.9 + 1.0) * 0.04;
        hp = Math.sin(t * 0.9 + 0.5) * 0.05 + Math.sin(t * 2.3) * 0.015;
        hr = Math.sin(t * 0.55 + 2.0) * 0.06;
      } else if (mode === 'burp_shoulder') {
        hy = 0.28 + Math.sin(t * 0.7) * 0.05;
        hp = -0.05 - burpPat * 0.10;
        hr = 0.08 + Math.sin(t * 0.9 + 0.6) * 0.04;
      } else if (isCrib) {
        hy = Math.sin(t * 0.3) * 0.02;
        hp = breathV * 0.01;
      } else if (isChoke) {
        // Đầu khẽ lắc khó chịu rõ rệt + nảy theo nhịp vỗ/ấn
        hy = Math.sin(t * 3.1) * 0.11 + Math.sin(t * 1.4 + 0.7) * 0.04;
        hp = Math.sin(t * 2.4) * 0.07 + impact * 0.10;
        hr = Math.sin(t * 2.7 + 1.2) * 0.06;
      }

      // Lớp 4: cựa quậy tay/chân bất đối xứng (biên độ nhìn rõ trực quan trên màn hình điện thoại nhưng tuyệt đối không gãy khớp)
      const fidBoost = fid * 1.15;
      let armFidL = fidBoost * Math.sin(t * 1.9) * 0.08 + tremL;
      let armFidR = fidBoost * Math.sin(t * 2.3 + 0.9) * 0.08 + tremR;
      let hipOffL = fidBoost * Math.sin(t * 1.6 + 0.4) * 0.055 + tremL * 0.6;
      let hipOffR = fidBoost * Math.sin(t * 2.1 + 2.1) * 0.055 + tremR * 0.6;
      let kneeOffL = fidBoost * Math.sin(t * 1.5) * 0.095 + tremL;
      let kneeOffR = fidBoost * Math.sin(t * 2.0 + 1.3) * 0.095 + tremR;
      footL = fidBoost * Math.sin(t * 1.5 + 0.8) * 0.19 + tremL * 2;
      footR = fidBoost * Math.sin(t * 2.0 + 2.0) * 0.19 + tremR * 2;

      if (isChoke) {
        // Sặc sữa: vung tay/đạp chân khẩn trương (tay ±0.20, hông ±0.14, gối ±0.26, bàn chân ±0.34), trộn 2 tần số lệch pha;
        // lúc tay người lớn chạm thì nảy về phía GẬP (an toàn khớp). Khuỷu nền gập sâu hơn để dao động không chạm ngưỡng kẹp.
        armElbow = -0.44;
        armFidL = Math.sin(t * 2.9) * 0.13 + Math.sin(t * 4.7 + 0.6) * 0.07 - impact * 0.16;
        armFidR = Math.sin(t * 2.3 + 1.9) * 0.13 + Math.sin(t * 5.3 + 2.4) * 0.07 - impact * 0.16;
        hipOffL = Math.sin(t * 2.1 + 0.4) * 0.10 + Math.sin(t * 3.7) * 0.04;
        hipOffR = Math.sin(t * 2.7 + 2.5) * 0.10 + Math.sin(t * 3.3 + 1.1) * 0.04;
        kneeOffL = Math.sin(t * 2.1 + 1.0) * 0.18 + Math.sin(t * 3.7 + 0.5) * 0.08 + impact * 0.12;
        kneeOffR = Math.sin(t * 2.7 + 3.1) * 0.18 + Math.sin(t * 3.3 + 1.6) * 0.08 + impact * 0.09;
        footL = Math.sin(t * 2.6 + 0.8) * 0.24 + Math.sin(t * 4.1) * 0.10;
        footR = Math.sin(t * 3.1 + 2.0) * 0.24 + Math.sin(t * 4.9 + 1.3) * 0.10;
      } else if (mode === 'burp_shoulder') {
        // Vỗ ợ hơi: đung đưa thả lỏng thấy rõ, tay ôm vai khẽ siết theo nhịp vỗ
        armFidL = Math.sin(t * 1.5) * 0.08 + Math.sin(t * 2.3 + 0.7) * 0.04 - burpPat * 0.05;
        armFidR = Math.sin(t * 1.9 + 0.9) * 0.08 + Math.sin(t * 2.7) * 0.04 - burpPat * 0.04;
        hipOffL = Math.sin(t * 1.3 + 0.4) * 0.06;
        hipOffR = Math.sin(t * 1.7 + 2.1) * 0.06;
        kneeOffL = Math.sin(t * 1.5) * 0.14 + burpPat * 0.04;
        kneeOffR = Math.sin(t * 1.9 + 1.3) * 0.14 + burpPat * 0.04;
        footL = Math.sin(t * 1.5 + 0.8) * 0.24;
        footR = Math.sin(t * 2.1 + 2.0) * 0.24;
      }

      if (mode === 'bicycle_legs') {
        const cyc = t * 2.6;
        const lPhase = Math.sin(cyc);
        const rPhase = Math.sin(cyc + Math.PI);
        hipL = -(0.45 + lPhase * 0.32);
        hipR = -(0.45 + rPhase * 0.32);
        abdL = 0.08;
        abdR = 0.08;
        kneeL = 0.65 + Math.max(0, lPhase) * 0.48;
        kneeR = 0.65 + Math.max(0, rPhase) * 0.48;
        // Bàn chân co duỗi theo nhịp đạp, 2 tay vung vẩy vui vẻ
        footL = Math.sin(cyc + 0.6) * 0.2;
        footR = Math.sin(cyc + Math.PI + 0.6) * 0.2;
        armFidL = Math.sin(t * 2.1) * 0.09;
        armFidR = Math.sin(t * 2.1 + 2.4) * 0.09;
      } else if (mode === 'tummy_time') {
        const liftWave = 0.85 + Math.sin(t * 1.6) * 0.15;
        const lookTurn = Math.sin(t * 1.1) * 0.24;
        spine3 = -0.22 * liftWave;
        neck1 = -0.32 * liftWave;
        neck2 = -0.28 * liftWave;
        headP = -0.24 * liftWave;
        headY = lookTurn;
        gazeBiasY = lookTurn * 0.8;
        // Xếp 2 cẳng tay bé gập ngang trên mặt thảm chống nâng ngực (KHÔNG cắm thẳng xuống xuyên thảm!)
        armFlex = -0.82;
        armAbd = 0.22;
        armElbow = -1.18;
        armTwist = 0.58;
        // Hai chân đập nhịp nhẹ vui vẻ phía sau (gối flex dương = ra sau)
        const kick = Math.sin(t * 3.2);
        hipL = -0.05;
        hipR = -0.05;
        abdL = 0.06;
        abdR = 0.06;
        kneeL = 0.12 + (0.5 + 0.5 * kick) * 0.25;
        kneeR = 0.12 + (0.5 - 0.5 * kick) * 0.25;
        footL = kick * 0.15;
        footR = -kick * 0.15;
      } else if (mode === 'side_recovery' || mode === 'seizure_watch' || mode === 'spitup_tilt') {
        // Nằm nghiêng an toàn: co nhẹ chân trên về trước và hạ khép xuống thảm (abdL âm để chân trên không lơ lửng!)
        hipL = -0.52;
        hipR = -0.22;
        abdL = -0.16;
        abdR = 0.04;
        kneeL = 0.68;
        kneeR = 0.32;
      } else if (mode === 'burp_shoulder') {
        // Bế vỗ ợ hơi: 2 tay bé ôm nhẹ lên phía ngực/vai bố mẹ, 2 chân co gập thả lỏng đung đưa nhẹ
        armFlex = -0.36;
        armAbd = 0.34;
        armElbow = -0.66;
        armTwist = 0.48;
        hipL = -0.42;
        hipR = -0.42;
        abdL = 0.14;
        abdR = 0.14;
        kneeL = 0.48;
        kneeR = 0.48;
      }

      // --- Áp dụng theo thứ tự cha -> con: cột sống -> cổ -> đầu ---
      applyBoneDelta('spine03', spine3 + breath03, 0, 0);
      applyBoneDelta('spine02', breath02, 0, 0);
      applyBoneDelta('neck01', neck1 + hp * 0.3, hy * 0.3, hr * 0.3);
      applyBoneDelta('neck02', neck2 + hp * 0.3, hy * 0.3, hr * 0.3);
      applyBoneDelta('head', headP + hp * 0.4, headY + hy * 0.4, hr * 0.4);
      // Cập nhật ma trận thế giới ngay sau khi xoay cột sống–cổ–đầu để clavicle, mắt, mí mắt & hàm đọc đúng hướng mới
      skeletonRoot?.updateMatrixWorld(true);

      // --- Vai -> tay -> ngón (Lớp 1 clavicle, Lớp 4 cựa quậy, Lớp 5 nắm hờ) ---
      applyAnatomicalDelta('clavicle_L', 0, 0, clav);
      applyAnatomicalDelta('clavicle_R', 0, 0, -clav);
      poseArms(armFlex, armAbd, armElbow, armTwist, armFidL, armFidR);
      const curlBase = isChoke ? 0.43 : isSeizure ? 0.42 : 0.30;
      const curlAmp = isChoke ? 0.10 : 0.20;
      curlFingers('L', curlBase + curlAmp * (0.5 + 0.5 * Math.sin(t * (isChoke ? 2.1 : 0.9))));
      curlFingers('R', curlBase + curlAmp * (0.5 + 0.5 * Math.sin(t * (isChoke ? 2.1 : 0.9) + 1.4)));

      // --- Hông -> gối -> bàn chân ---
      poseLeg('L', hipL + hipOffL, abdL, kneeL + kneeOffL);
      poseLeg('R', hipR + hipOffR, abdR, kneeR + kneeOffR);
      applyAnatomicalDelta('foot_L', footL, 0, 0);
      applyAnatomicalDelta('foot_R', footR, 0, 0);

      // --- Lớp 2: mặt (hệ head): mí mắt, nhãn cầu, hàm ---
      let blink = 0;
      if (isCrib) {
        blink = 1;
      } else {
        const bt = (t + 1.1) % 3.6;
        blink = bt < 0.06 ? bt / 0.06 : bt < 0.22 ? 1 - (bt - 0.06) / 0.16 : 0;
        blink = blink * blink * (3 - 2 * blink);
      }
      if (isChoke) blink = Math.max(blink, 0.52);
      else if (isSeizure) blink = Math.max(blink, 0.45);
      applyHeadDelta('orbicularis03_L', 0.42 * blink, 0, 0);
      applyHeadDelta('orbicularis03_R', 0.42 * blink, 0, 0);
      applyHeadDelta('orbicularis04_L', -0.10 * blink, 0, 0);
      applyHeadDelta('orbicularis04_R', -0.10 * blink, 0, 0);
      if (!isCrib) {
        const gx = Math.sin(t * 0.8) * 0.04;
        const gy = Math.sin(t * 0.5) * 0.12 + Math.sin(t * 1.3 + 1.0) * 0.05 + gazeBiasY;
        // Hai mắt luôn liếc đồng bộ cùng một góc nhìn (không lệch pha gây lác)
        applyHeadDelta('eye_L', gx, gy, 0);
        applyHeadDelta('eye_R', gx, gy, 0);
      }
      if (isChoke) {
        // Miệng mở hé rõ, dao động theo nhịp thở gấp (0.16..0.32)
        applyHeadDelta('jaw', 0.16 + 0.16 * (0.5 + 0.5 * Math.sin(t * 4.4 + 0.6)), 0, 0);
      } else if (isSeizure) {
        applyHeadDelta('jaw', 0.12 + 0.06 * (0.5 + 0.5 * Math.sin(t * 2.2)), 0, 0);
      }

      let targetRotX = 0;
      if (mode === 'side_recovery' || mode === 'seizure_watch') {
        targetRotX = Math.PI / 2;
      } else if (mode === 'spitup_tilt') {
        targetRotX = Math.PI * 0.45;
      } else if (isFlip) {
        const flipT = Math.min(1, Math.max(0, (prog - 0.15) / 0.65));
        const easedFlip = flipT < 0.5 ? 2 * flipT * flipT : 1 - Math.pow(-2 * flipT + 2, 2) / 2;
        targetRotX = THREE.MathUtils.lerp(Math.PI, 0, easedFlip);
      } else if (!st.supine) {
        targetRotX = Math.PI;
      }

      const targetTiltZ = THREE.MathUtils.degToRad(st.tiltDeg);
      const lerpAlpha = Math.min(0.18, 0.09 * spd + 0.05);
      babyPivot.rotation.x = THREE.MathUtils.lerp(babyPivot.rotation.x, targetRotX, lerpAlpha);
      assembly.rotation.z = THREE.MathUtils.lerp(assembly.rotation.z, targetTiltZ, lerpAlpha);

      const swayX = isCradle ? Math.sin(animTime * 2.0) * 0.055 : 0;
      assembly.position.x = THREE.MathUtils.lerp(assembly.position.x, swayX, 0.12);
      // Lớp 6: thân bé nhún đàn hồi khi bàn tay chạm nhịp vỗ/ấn (lifeBeat ~0 = lúc chạm); nâng nhẹ thân khi tummy_time để tay bé nằm TRÊN mặt thảm
      const contactBump = isChoke ? -0.024 * impact : isBeatMode ? -0.015 * Math.pow(1 - lifeBeat, 3) : 0;
      const baseBabyY = mode === 'tummy_time' ? 0.026 : usesMat || isCrib ? -0.02 : Math.sin(animTime * 2.4) * 0.005;
      babyPivot.position.y = baseBabyY + contactBump;

      // Cập nhật ma trận thế giới của toàn bộ xương bé TRƯỚC khi đọc tọa độ neo cho 2 bàn tay!
      assembly.updateMatrixWorld(true);

      const headPt = getBonePos('head', [-0.31, 0.0, 0.0]);
      const jawPt = getBonePos('jaw', [-0.30, -0.04, 0.0]);
      const neckPt = getBonePos('neck02', [-0.23, 0.0, 0.0]);
      const pelvisL = getBonePos('pelvis_L', [0.13, 0.0, 0.03]);
      const pelvisR = getBonePos('pelvis_R', [0.13, 0.0, -0.03]);
      const pelvisPt: [number, number, number] = [
        (pelvisL[0] + pelvisR[0]) * 0.5,
        (pelvisL[1] + pelvisR[1]) * 0.5,
        (pelvisL[2] + pelvisR[2]) * 0.5,
      ];
      // Nội suy giải phẫu trực tiếp từ Cổ -> Khung chậu để luôn đúng điểm ngực/bả vai/rốn!
      const lerpPt = (
        a: [number, number, number],
        b: [number, number, number],
        t: number
      ): [number, number, number] => [
        THREE.MathUtils.lerp(a[0], b[0], t),
        THREE.MathUtils.lerp(a[1], b[1], t),
        THREE.MathUtils.lerp(a[2], b[2], t),
      ];
      const upperBackPt = lerpPt(neckPt, pelvisPt, 0.36); // Giữa hai bả vai
      const sternumPt = lerpPt(neckPt, pelvisPt, 0.44); // Giữa xương ức dưới đường nối 2 núm vú
      const bellyPt = lerpPt(neckPt, pelvisPt, 0.72); // Quanh rốn (ngay trên cạp tã)

      // ==================== TWO-BONE IK NEO THEO XƯƠNG EM BÉ ====================
      const omega = ((st.rhythmBpm || 60) / 60) * Math.PI;
      const beatLift = Math.abs(Math.sin(animTime * omega));
      const ikLerp = 0.22;

      if (mode === 'cradle_hold') {
        // Bế nôi đỡ cổ: Hai khuỷu tay hạ thấp & mở ngang tự nhiên; lòng bàn tay ôm trọn gáy (-X) và mông (+X)
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: [-0.24, 0.06, -0.44],
            contact: [neckPt[0] - 0.02, neckPt[1] - 0.082, 0.025],
            contactType: 'palm',
            elbowPole: [-0.42, -0.22, -0.26],
            fingerDir: [-0.08, 0.14, 0.98],
            palmNormal: [0.05, 0.98, -0.14],
            fingerMode: 'cup',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: [0.22, 0.06, -0.44],
            contact: [pelvisPt[0] + 0.01, pelvisPt[1] - 0.095, 0.03],
            contactType: 'palm',
            elbowPole: [0.40, -0.22, -0.26],
            fingerDir: [0.08, 0.14, 0.98],
            palmNormal: [-0.05, 0.98, -0.14],
            fingerMode: 'cup',
          },
          ikLerp
        );
      } else if (mode === 'prone_hold') {
        // Sặc sữa B1: vai/khuỷu định nghĩa theo WORLD thẳng đứng (bố mẹ ngồi thẳng lưng, không bị nghiêng theo tiltDeg)
        // Cẳng tay trái luồn DỌC DƯỚI bụng–ngực bé, bàn tay trái đỡ trọn xương hàm
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.38, -0.02, -0.26, tupShL),
            contact: [jawPt[0] + 0.01, jawPt[1] - 0.058, 0.0],
            contactType: 'palm',
            elbowPole: worldToAssembly(0.24, -0.26, -0.06, tupElL),
            fingerDir: [-0.96, 0.22, 0.08],
            palmNormal: [0.20, 0.98, 0.0],
            fingerMode: 'cup',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.34, 0.14, -0.44, tupShR),
            contact: [upperBackPt[0] + 0.04, upperBackPt[1] + 0.088, 0.0],
            contactType: 'palm',
            elbowPole: worldToAssembly(0.46, 0.02, -0.26, tupElR),
            fingerDir: [-0.46, -0.10, 0.88],
            palmNormal: [0.04, -0.99, -0.10],
            fingerMode: 'cup',
          },
          ikLerp
        );
      } else if (mode === 'back_blow') {
        // Sặc sữa B2: Cẳng tay trái đỡ dọc dưới thân & hàm; GÓT BÀN TAY phải vỗ dứt khoát giữa 2 bả vai
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.38, -0.02, -0.26, tupShL),
            contact: [jawPt[0] + 0.01, jawPt[1] - 0.058, 0.0],
            contactType: 'palm',
            elbowPole: worldToAssembly(0.24, -0.26, -0.06, tupElL),
            fingerDir: [-0.96, 0.22, 0.08],
            palmNormal: [0.20, 0.98, 0.0],
            fingerMode: 'cup',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.34, 0.14, -0.44, tupShR),
            // Gót bàn tay vỗ vào giữa 2 bả vai, quỹ đạo hơi đẩy về phía đầu bé (-X) lúc chạm
            contact: [upperBackPt[0] - 0.018 * (1 - beatLift), upperBackPt[1] + 0.074 + beatLift * 0.082, 0.0],
            contactType: 'heel',
            elbowPole: worldToAssembly(0.46, 0.02, -0.26, tupElR),
            fingerDir: [-0.26, 0.22, 0.94],
            palmNormal: [0.08, -0.98, 0.20],
            fingerMode: 'heel_blow',
          },
          ikLerp
        );
      } else if (mode === 'flip_supine') {
        // Sặc sữa B3: Hai cẳng tay kẹp chắc mặt dưới & mặt trên (sandwich) xoay lật ngửa nguyên khối
        const flipAngle = babyPivot.rotation.x; // PI -> 0
        // Hai tay đi trên vòng tròn bán kính cố định R quanh trục X của bé. Vai & khuỷu đi theo cùng phía với bàn tay
        // (khuỷu luôn đẩy RA NGOÀI theo hướng tâm) => cả cẳng tay lẫn bắp tay không cắt ngang thân bé ở mọi góc lật.
        const flipR = 0.118;
        const fc = Math.cos(flipAngle);
        const fs = Math.sin(flipAngle);
        const flipY = babyPivot.position.y;
        // Tay trái: dưới (PI) -> mặt trước +Z (PI/2) -> trên (0), vòng qua phía chân bé
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: [0.40, 0.24 * fc, -0.22 + 0.40 * fs],
            contact: [neckPt[0], flipY + flipR * fc, flipR * fs],
            contactType: 'palm',
            elbowPole: [0.40, 0.54 * fc, -0.22 + 0.70 * fs],
            fingerDir: [-0.94, -0.26 * fc, 0.10 - 0.36 * fs],
            palmNormal: [0, -fc, -fs],
            fingerMode: 'cup',
          },
          ikLerp
        );
        // Tay phải: trên (PI, vai = world [0.28, 0.28, -0.32]) -> mặt sau -Z (PI/2) -> dưới đỡ gáy (0)
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: [0.372, -0.135 * fc, -0.32],
            contact: [neckPt[0], flipY - flipR * fc, -flipR * fs],
            contactType: 'palm',
            elbowPole: [0.372, -0.435 * fc, -0.32 - 0.30 * fs],
            fingerDir: [-0.88, 0.34 * fc, 0.32],
            palmNormal: [0, fc, fs],
            fingerMode: 'cup',
          },
          ikLerp
        );
      } else if (mode === 'chest_thrust') {
        // Sặc sữa B4: Cẳng tay trái đỡ dọc dưới lưng–gáy đầu thấp; ĐẦU 2 NGÓN TAY phải ấn vuông góc xuống giữa xương ức
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.38, -0.02, -0.26, tupShL),
            contact: [headPt[0] + 0.02, headPt[1] - 0.105, 0.0],
            contactType: 'palm',
            elbowPole: worldToAssembly(0.24, -0.26, -0.06, tupElL),
            fingerDir: [-0.96, 0.22, 0.08],
            palmNormal: [0.18, 0.98, 0.0],
            fingerMode: 'cup',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.24, 0.34, -0.30, tupShR),
            contact: [sternumPt[0], sternumPt[1] + 0.070 + beatLift * 0.032, 0.0],
            contactType: 'fingertips',
            // Khuỷu phải CAO HƠN cổ tay thì cẳng tay mới chúc xuống cùng hướng ngón (góc cổ tay ~28-33°, không chạm ngưỡng kẹp 44°)
            elbowPole: worldToAssembly(0.25, 0.60, -0.14, tupElR),
            fingerDir: [-0.54, -0.78, 0.32],
            palmNormal: [-0.30, 0.48, 0.82],
            fingerMode: 'two_fingers',
          },
          ikLerp
        );
      } else if (mode === 'burp_shoulder') {
        // Vỗ ợ hơi: vai & khuỷu định nghĩa theo hệ WORLD thẳng đứng (không bị xoay xiên -56° theo tiltDeg!)
        // Tay trái nâng chắc mông bé từ bên dưới; tay phải khum vỗ êm giữa 2 bả vai
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: worldToAssembly(-0.18, -0.22, -0.44, tupShL),
            contact: [pelvisPt[0] + 0.05, pelvisPt[1] - 0.10, 0.02],
            contactType: 'palm',
            elbowPole: worldToAssembly(-0.08, -0.42, -0.24, tupElL),
            fingerDir: [-0.12, 0.08, 0.98],
            palmNormal: [-0.42, 0.90, -0.04],
            fingerMode: 'cup',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: worldToAssembly(0.32, 0.06, -0.44, tupShR),
            contact: [upperBackPt[0], upperBackPt[1] + 0.095 + beatLift * 0.065, 0.0],
            contactType: 'palm',
            elbowPole: worldToAssembly(0.44, -0.14, -0.26, tupElR),
            fingerDir: [-0.40, 0.0, 0.91],
            palmNormal: [0.0, -1.0, 0.0],
            fingerMode: 'cup',
          },
          ikLerp
        );
      } else if (mode === 'bicycle_legs') {
        // Đạp xe chân: Hai tay bám TRỰC TIẾP cổ chân / ống chân dưới (lowerleg02 -> foot) không chạm đùi/tã!
        const lShin = getBonePos('lowerleg02_L', [0.38, 0.04, 0.08]);
        const lFoot = getBonePos('foot_L', [0.44, 0.02, 0.08]);
        const rShin = getBonePos('lowerleg02_R', [0.38, 0.04, -0.08]);
        const rFoot = getBonePos('foot_R', [0.44, 0.02, -0.08]);

        const ankleL = lerpPt(lShin, lFoot, 0.45);
        const ankleR = lerpPt(rShin, rFoot, 0.45);

        // Tách nhẹ góc 2 vai về phía chân (+X) để 2 cẳng tay thoáng rõ, không chồng lên nhau
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: [0.74, 0.16, -0.32],
            contact: [ankleR[0] + 0.025, ankleR[1] - 0.005, ankleR[2] - 0.036],
            contactType: 'palm',
            elbowPole: [0.60, -0.06, -0.40],
            fingerDir: [-0.72, 0.08, 0.68],
            palmNormal: [-0.55, 0.30, 0.78],
            fingerMode: 'cup',
          },
          0.35
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: [0.74, 0.16, 0.30],
            contact: [ankleL[0] + 0.025, ankleL[1] - 0.005, ankleL[2] + 0.036],
            contactType: 'palm',
            elbowPole: [0.60, -0.06, 0.40],
            fingerDir: [-0.72, 0.08, -0.68],
            palmNormal: [-0.55, 0.30, -0.78],
            fingerMode: 'cup',
          },
          0.35
        );
      } else if (mode === 'belly_massage') {
        // Xoa bụng chiều kim đồng hồ: Nâng cao bàn tay & khuỷu tay LÊN TRÊN mặt da bụng (+0.136) để tuyệt đối KHÔNG xuyên thân bé!
        const angle = animTime * 2.2;
        const cx = bellyPt[0] + Math.cos(angle) * 0.036;
        const cz = Math.sin(angle) * 0.036;
        massageRing.position.set(bellyPt[0], bellyPt[1] + 0.122, 0);

        const shoulderRest = lerpPt(neckPt, pelvisPt, 0.32);
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: [-0.38, 0.20, -0.46],
            contact: [shoulderRest[0] - 0.02, shoulderRest[1] + 0.115, -0.145],
            contactType: 'palm',
            elbowPole: [-0.48, 0.10, -0.28],
            fingerDir: [0.16, -0.18, 0.97],
            palmNormal: [0.0, -0.96, 0.26],
            fingerMode: 'relaxed',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: [0.42, 0.22, -0.44],
            contact: [cx, bellyPt[1] + 0.138, cz],
            contactType: 'palm',
            elbowPole: [0.50, 0.14, -0.24],
            fingerDir: [-0.42, -0.08, 0.90],
            palmNormal: [0.0, -1.0, -0.08],
            fingerMode: 'flat',
          },
          0.35
        );
      } else if (mode === 'tummy_time') {
        // Tummy Time: Tay bố mẹ hạ thấp tựa êm ngang mặt thảm trước mặt bé, vẫy nhẹ khích lệ bé ngóc đầu
        const waveY = Math.sin(animTime * 3.0) * 0.026;
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: [-0.80, 0.06, -0.34],
            contact: [-0.50, -0.02 + waveY, 0.10],
            contactType: 'palm',
            elbowPole: [-0.70, -0.08, -0.16],
            fingerDir: [0.80, 0.24, 0.54],
            palmNormal: [-0.20, 0.96, -0.14],
            fingerMode: 'flat',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: false,
            shoulder: [0, 0, 0],
            contact: [0, 0, 0],
            elbowPole: [0, 0, 0],
            fingerDir: [0, 1, 0],
            palmNormal: [0, 0, 1],
          },
          ikLerp
        );
      } else if (mode === 'spitup_tilt') {
        // Nghiêng bé khi trớ sữa: 2 bàn tay đỡ êm phía sau lưng & hông giữ bé nghiêng về +Z
        solveAndPlaceArmIK(
          leftArm,
          leftArmState,
          {
            visible: true,
            shoulder: [-0.24, 0.16, -0.46],
            contact: [upperBackPt[0] - 0.02, upperBackPt[1] + 0.02, -0.10],
            contactType: 'palm',
            elbowPole: [-0.38, -0.06, -0.32],
            fingerDir: [0.12, -0.05, 0.99],
            palmNormal: [0.0, 0.34, 0.94],
            fingerMode: 'cup',
          },
          ikLerp
        );
        solveAndPlaceArmIK(
          rightArm,
          rightArmState,
          {
            visible: true,
            shoulder: [0.24, 0.16, -0.46],
            contact: [pelvisPt[0], pelvisPt[1] + 0.02, -0.10],
            contactType: 'palm',
            elbowPole: [0.38, -0.06, -0.32],
            fingerDir: [-0.12, -0.05, 0.99],
            palmNormal: [0.0, 0.34, 0.94],
            fingerMode: 'cup',
          },
          ikLerp
        );
      } else {
        // safe_crib, side_recovery và seizure_watch (KHÔNG ghì giữ bé): ẩn hoàn toàn tay người lớn để nhìn rõ bé
        leftArm.group.visible = false;
        rightArm.group.visible = false;
        leftArmState.initialized = false;
        rightArmState.initialized = false;
      }

      // Đặt điểm nhấn hotspot chuẩn theo tọa độ giải phẫu thực của bé (ẩn trong cũi ngủ để bé nằm gọn tự nhiên)
      hotspotGroup.visible = !isCrib;
      if (hl === 'head_tilt') {
        hotspotGroup.position.set(
          mode === 'seizure_watch' ? jawPt[0] : headPt[0],
          mode === 'seizure_watch' ? jawPt[1] - 0.01 : headPt[1] + 0.10,
          mode === 'seizure_watch' ? 0.12 : 0
        );
      } else if (hl === 'chest_zone') {
        hotspotGroup.position.set(sternumPt[0], sternumPt[1] + 0.095, 0);
      } else if (hl === 'belly_zone') {
        hotspotGroup.position.set(bellyPt[0], bellyPt[1] + 0.105, 0);
      } else if (hl === 'leg_zone') {
        const kneeL = getBonePos('lowerleg01_L', [0.30, 0.06, 0.06]);
        const kneeR = getBonePos('lowerleg01_R', [0.30, 0.06, -0.06]);
        const kneeMid = lerpPt(kneeL, kneeR, 0.5);
        hotspotGroup.position.set(kneeMid[0] + 0.03, kneeMid[1] + 0.09, 0);
      } else if (hl === 'forearm_support') {
        hotspotGroup.position.set(neckPt[0], neckPt[1] - 0.085, 0.03);
      } else if (hl === 'crib_safe') {
        hotspotGroup.position.set(sternumPt[0], sternumPt[1] + 0.14, 0);
      } else if (hl === 'side_recovery') {
        hotspotGroup.position.set(jawPt[0], jawPt[1] - 0.01, 0.13);
      } else {
        hotspotGroup.position.set(upperBackPt[0], upperBackPt[1] + 0.095, 0);
      }

      const pulse = 1 + Math.sin(now * 0.0045) * 0.22;
      hotspotHalo.scale.set(pulse, pulse, 1);

      if (targetCamPosRef.current) {
        camera.position.lerp(targetCamPosRef.current, 0.12);
        if (camera.position.distanceTo(targetCamPosRef.current) < 0.02) {
          targetCamPosRef.current = null;
        }
      }

      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.3;
      controls.update();
      renderer.render(scene, camera);
    };

    const setRunning = (nextRunning: boolean) => {
      if (nextRunning && !running) {
        running = true;
        lastFrameTime = performance.now();
        onResize();
        rafId = window.requestAnimationFrame(animate);
      } else if (!nextRunning && running) {
        running = false;
        window.cancelAnimationFrame(rafId);
      }
    };

    loopControlRef.current = { setRunning };
    if (isActiveRef.current) {
      setRunning(true);
    }

    return () => {
      loopControlRef.current = null;
      running = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
          else mesh.material.dispose();
        }
      });
      shoulderFadeMap.dispose();
      controls.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, []);

  const setCameraPreset = (preset: 'side' | 'top' | 'under' | 'iso') => {
    setAutoRotate(false);
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    if (preset === 'side') targetCamPosRef.current = new THREE.Vector3(0.06, 0.36, 2.02);
    if (preset === 'top') targetCamPosRef.current = new THREE.Vector3(0.04, 2.18, 0.56);
    if (preset === 'under') targetCamPosRef.current = new THREE.Vector3(-0.62, -0.22, 1.80);
    if (preset === 'iso') targetCamPosRef.current = new THREE.Vector3(1.18, 0.68, 1.76);
    ctrl.target.set(0, 0.01, 0);
  };

  useEffect(() => {
    if (playMode === 'sequence') {
      setCameraPreset(currentStep.cameraPreset);
    }
  }, [currentStep.id, playMode]);

  const isStuckStep = stuckStepIds.includes(currentStep.id);

  return (
    <div className="space-y-3">
      {/* KHUNG SÂN KHẤU 3D TOÀN CẢNH 360° */}
      <div
        className="relative rounded-[26px] overflow-hidden border-2 transition-colors"
        style={{
          height: '295px',
          borderColor: isStuckStep ? '#EB8DB5' : nightMode ? '#334063' : '#F3D4E2',
          background: nightMode
            ? 'radial-gradient(circle at 50% 42%, #26314E 0%, #151B2C 100%)'
            : 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #EDF6FC 58%, #FFF0F6 100%)',
        }}
      >
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/75 backdrop-blur-xs">
            <div className="w-10 h-10 rounded-full border-4 border-[#A8D1E7] border-t-[#EB8DB5] animate-spin" />
            <span className="font-mali text-xs mt-2 text-[#5A6C7D]">Đang mở mô hình 3D em bé...</span>
          </div>
        )}

        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-1.5 pointer-events-none">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="font-mali text-xs font-bold px-3 py-1 rounded-full shadow-xs"
              style={
                nightMode
                  ? { background: 'rgba(37,46,69,0.94)', color: '#F5B3D1', border: '1.2px solid #74405E' }
                  : { background: 'rgba(252,250,242,0.95)', color: '#C95A8A', border: '1.2px solid #F4C8DA' }
              }
            >
              Nhịp {currentStep.stepNumber}/{sequence.steps.length}: {currentStep.hotspotLabel}
            </span>
            {currentStep.tiltDeg > 0 && (
              <span
                className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full shadow-xs"
                style={
                  nightMode
                    ? { background: 'rgba(27,46,70,0.94)', color: '#9CD2F2', border: '1.2px solid #30597A' }
                    : { background: 'rgba(232,245,252,0.95)', color: '#3E7FA3', border: '1.2px solid #B7DDF0' }
                }
              >
                Đầu thấp hơn ngực
              </span>
            )}
          </div>
          {playMode === 'loop_step' && (
            <span className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EB8DB5] text-white shadow-xs flex-shrink-0">
              Đang lặp nhịp này
            </span>
          )}
        </div>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'side', label: 'Ngang' },
                { id: 'top', label: 'Trên' },
                { id: 'under', label: 'Gầm tay' },
              ] as const
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => setCameraPreset(cam.id)}
                className="font-mali text-[11px] px-2.5 py-1 rounded-full bg-white/92 text-[#496A80] border border-[#D4E7F2] shadow-xs active:scale-95"
              >
                {cam.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="font-mali text-[11px] px-2.5 py-1 rounded-full font-bold shadow-xs transition-all"
            style={{
              background: autoRotate ? '#B84C7B' : nightMode ? 'rgba(37,46,69,0.92)' : 'rgba(255,255,255,0.92)',
              color: autoRotate ? '#FFFFFF' : nightMode ? '#CBD5E1' : '#6B5F6E',
              border: `1.2px solid ${nightMode ? '#3A4560' : '#F2C8DA'}`,
            }}
          >
            {autoRotate ? 'Đang xoay 360°' : 'Xoay 360°'}
          </button>
        </div>
      </div>

      {/* BỘ ĐIỀU KHIỂN CHẠY TRỌN BỘ CHUỖI + LẶP BƯỚC MẮC + TỐC ĐỘ 0.5x */}
      <div className="tilted-card-wrap">
        <div
          className="tilted-backing tilted-backing-left"
          style={{ background: 'linear-gradient(135deg, #FFBFC5 0%, #A8D1E7 100%)' }}
        />
        <div className="baloom-card baloom-surface p-3.5 border border-[#F2E2EA] space-y-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                if (playMode === 'loop_step') {
                  onPlayModeChange('sequence');
                  onPlayingChange(true);
                } else {
                  onPlayingChange(!isPlaying);
                }
              }}
              className="font-mali flex-1 min-w-[138px] py-2 px-3 rounded-full text-xs font-bold text-white shadow-xs transition-transform active:scale-95"
              style={{
                background:
                  playMode === 'sequence' && isPlaying
                    ? 'linear-gradient(90deg, #D4A3C4, #8EC5E3)'
                    : 'linear-gradient(90deg, #EB8DB5, #8EC5E3)',
              }}
            >
              {playMode === 'loop_step'
                ? '▶ Chạy trọn bộ chuỗi'
                : isPlaying
                  ? '⏸ Tạm dừng chuỗi'
                  : '▶ Chạy trọn bộ chuỗi'}
            </button>

            <button
              type="button"
              onClick={() => {
                const nextMode = playMode === 'loop_step' ? 'sequence' : 'loop_step';
                onPlayModeChange(nextMode);
                onPlayingChange(true);
              }}
              className="font-mali px-3 py-2 rounded-full text-xs font-bold transition-all active:scale-95"
              style={
                nightMode
                  ? {
                      background: playMode === 'loop_step' ? '#3A2236' : '#252E45',
                      color: playMode === 'loop_step' ? '#F5B3D1' : '#9CD2F2',
                      border: playMode === 'loop_step' ? '1.5px solid #EB8DB5' : '1.2px solid #30597A',
                    }
                  : {
                      background: playMode === 'loop_step' ? '#FFE4EF' : '#F4F8FC',
                      color: playMode === 'loop_step' ? '#B84C7B' : '#3F6F8C',
                      border: playMode === 'loop_step' ? '1.5px solid #EB8DB5' : '1.2px solid #D3E6F4',
                    }
              }
            >
              {playMode === 'loop_step' ? 'Đang lặp nhịp này' : 'Lặp nhịp này'}
            </button>

            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
              className="font-mali px-2.5 py-2 rounded-full text-xs font-bold transition-all active:scale-95"
              style={
                nightMode
                  ? {
                      background: speed === 0.5 ? '#1B2E46' : '#252E45',
                      color: speed === 0.5 ? '#9CD2F2' : '#CBD5E1',
                      border: '1.2px solid #30597A',
                    }
                  : {
                      background: speed === 0.5 ? '#E6F4FC' : '#FFFFFF',
                      color: speed === 0.5 ? '#2E779E' : '#6B5F6E',
                      border: '1.2px solid #CDE4F2',
                    }
              }
              title="Chỉnh tốc độ chạy động tác"
            >
              {speed === 0.5 ? '0.5x Chậm' : '1x'}
            </button>

            {currentStep.rhythmCount > 0 && (
              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                className="font-mali px-2.5 py-2 rounded-full text-xs font-bold transition-all active:scale-95"
                style={
                  nightMode
                    ? {
                        background: soundOn ? '#3A2236' : '#252E45',
                        color: soundOn ? '#F5B3D1' : '#CBD5E1',
                        border: '1.2px solid #74405E',
                      }
                    : {
                        background: soundOn ? '#FFF0F6' : '#FFFFFF',
                        color: soundOn ? '#B84C7B' : '#6B5F6E',
                        border: '1.2px solid #F2D2E1',
                      }
                }
              >
                {soundOn ? 'Có nhịp' : 'Im lặng'}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] baloom-subtext text-[#807584]">
              <span className="min-w-0">Chọn nhịp chuyển động để quan sát kỹ góc đặt tay:</span>
              <span className="font-mali font-bold text-[#C95A8A] flex-shrink-0">
                {playMode === 'sequence' ? 'Đang chạy liên hoàn' : 'Đang lặp nhịp này'}
              </span>
            </div>

            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${sequence.steps.length}, minmax(0, 1fr))` }}
            >
              {sequence.steps.map((st, idx) => {
                const active = idx === stepIndex;
                const passed = playMode === 'sequence' && idx < stepIndex;
                const stuck = stuckStepIds.includes(st.id);
                const fillPct = active ? Math.round(stepProgress * 100) : passed ? 100 : 0;

                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStep(idx, true)}
                    className="relative rounded-2xl px-1.5 pt-2 pb-2.5 text-center transition-all active:scale-95 overflow-hidden border"
                    style={{
                      background: nightMode
                        ? active
                          ? '#3A2236'
                          : stuck
                            ? '#2E2033'
                            : '#252E45'
                        : active
                          ? '#FFF3F8'
                          : stuck
                            ? '#FFF8FB'
                            : '#F8FBFD',
                      borderColor: active ? '#EB8DB5' : stuck ? '#F4A6C5' : nightMode ? '#34405E' : '#E3EEF5',
                    }}
                  >
                    {stuck && (
                      <span className="block font-mali text-[9px] font-bold text-white bg-[#E3658D] rounded-full px-1.5 py-0.5 mb-1 mx-auto w-fit animate-soft-pulse">
                        Mắc ở VR
                      </span>
                    )}
                    <div
                      className="font-mali text-[11px] font-bold leading-tight"
                      style={{
                        color: nightMode ? (active ? '#F5B3D1' : '#BCCDE2') : active ? '#B84C7B' : '#4E6B80',
                      }}
                    >
                      {stripStepPrefix(st.shortTitle)}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#EDE6EE]">
                      <div
                        className="h-full transition-[width] duration-75"
                        style={{
                          width: `${fillPct}%`,
                          background: stuck ? '#E3658D' : 'linear-gradient(90deg, #EB8DB5, #74B4D8)',
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#F0E3EB] space-y-2">
            <div className="font-mali text-sm font-bold leading-snug text-[#3A313D]">
              {currentStep.mantra}
            </div>
            {Boolean(currentStep.rhythmCount && currentStep.rhythmCount > 0) && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: Math.min(currentStep.rhythmCount, 5) }).map((_, i) => {
                    const num = i + 1;
                    const lit = isPlaying && activeBeat === num;
                    return (
                      <span
                        key={num}
                        className="font-mali w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-transform"
                        style={{
                          background: lit ? '#D9385A' : nightMode ? '#1B2E46' : '#EBF5FA',
                          color: lit ? '#FFFFFF' : nightMode ? '#9CD2F2' : '#3F6F8C',
                          transform: lit ? 'scale(1.2)' : 'scale(1)',
                        }}
                      >
                        {num}
                      </span>
                    );
                  })}
                </div>
                <span className="font-mali text-[11px] font-bold text-[#4C86A8]">
                  Nhịp {speed === 0.5 ? 'chậm 0.5x' : 'chuẩn'}
                </span>
              </div>
            )}
          </div>

          <details className="text-xs baloom-subtext text-[#675D6A]">
            <summary className="font-mali font-bold text-[#4B8BB0] cursor-pointer select-none">
              Xem thêm lưu ý &amp; nguồn y khoa của nhịp này
            </summary>
            <p className="mt-1.5 leading-relaxed">{currentStep.tip}</p>
            <p className="mt-1 text-[11px] text-[#8E8190]">Nguồn: {sequence.source}</p>
          </details>
        </div>
      </div>
    </div>
  );
};
