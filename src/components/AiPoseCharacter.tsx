import { useEffect, useState } from 'react';

interface PoseRig {
  // Torso / head
  torsoY: number; // vertical shift (+ down, - up)
  torsoTilt: number; // degrees lean forward/side visual tilt
  torsoScaleX: number; // subtle twist/chest open illusion
  shoulderY: number; // shrug offset (- up, + down)
  headX: number;
  headY: number;
  headTilt: number;
  mouthMode: 'smile' | 'wide' | 'pucker' | 'calm';
  eyesClosed: boolean;
  // Arms in SVG degrees relative to hanging straight down (0 = down, -90 = right, +90 = left)
  // Upper arm angle & forearm bend relative to upper arm
  lShoulderX: number;
  rShoulderX: number;
  lUpperArm: number; // degrees (+ swings outward left, - swings across body right)
  lForearm: number; // degrees bend relative to upper arm
  rUpperArm: number; // degrees (- swings outward right, + swings across body left)
  rForearm: number; // degrees bend relative to upper arm
  lWrist: number;
  rWrist: number;
  // Legs: front-ish 3/4 seated view offsets from hip joint
  lKneeLift: number; // 0 seated normal, 1 knee lifted high
  rKneeLift: number;
  lLegExtend: number; // 0 bent 90 deg, 1 extended forward/out
  rLegExtend: number;
  lAnkleAngle: number; // degrees
  rAnkleAngle: number;
  // Optional visual phase indicator
  phaseText: string;
  breathRing?: number; // 0..1
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothWave(phase: number): number {
  return (1 - Math.cos(phase)) * 0.5;
}

// Compute 2D endpoint of a limb segment
function limbEnd(
  x: number,
  y: number,
  length: number,
  angleDegFromDown: number,
): { x: number; y: number } {
  const rad = (angleDegFromDown * Math.PI) / 180;
  return {
    x: x - Math.sin(rad) * length,
    y: y + Math.cos(rad) * length,
  };
}

function computePoseRig(
  _poseId: number,
  tSec: number,
  roundElapsedSec?: number,
): PoseRig {
  const base: PoseRig = {
    torsoY: 0,
    torsoTilt: 0,
    torsoScaleX: 1,
    shoulderY: 0,
    headX: 0,
    headY: 0,
    headTilt: 0,
    mouthMode: 'calm',
    eyesClosed: false,
    lShoulderX: -46,
    rShoulderX: 46,
    lUpperArm: 14,
    lForearm: -26,
    rUpperArm: -14,
    rForearm: 26,
    lWrist: 0,
    rWrist: 0,
    lKneeLift: 0,
    rKneeLift: 0,
    lLegExtend: 0,
    rLegExtend: 0,
    lAnkleAngle: 0,
    rAnkleAngle: 0,
    phaseText: 'เตรียมท่า: นั่งตัวตรง วางมือหน้าขา',
    breathRing: 0,
  };

  // Gentle natural blinking
  const blinkCycle = tSec % 4.5;
  const naturalBlink = blinkCycle > 4.28;

  // Synchronize with 60-second guided round when provided:
  // 0  - 15s: Step 1 - Preparation (seated straight, hands on thighs)
  // 15 - 25s: Step 2 - Place affected palm down, opposite hand grabs upper arm
  // 25 - 40s: Step 3 - Deep inhale, turn head to weak side, massage upper arm (10s+ hold)
  // 40 - 60s: Step 4 - Slowly release back to preparation & breathe calmly
  const cycle = roundElapsedSec !== undefined ? roundElapsedSec : tSec % 60;
  let armPlace = 0;
  let holdFactor = 0;
  let massagePulse = 0;
  let phaseText = 'ขั้นที่ 1: นั่งตัวตรง วางมือหน้าขา';
  let breath = 0;

  if (cycle < 15) {
    breath = Math.sin(tSec * 1.4) * 0.15 + 0.15;
    phaseText = 'ขั้นที่ 1: เตรียมท่า นั่งตัวตรง วางมือหน้าขา';
  } else if (cycle < 25) {
    const p = Math.min(1, (cycle - 15) / 6);
    armPlace = smoothWave(p * Math.PI);
    breath = 0.25 + p * 0.25;
    phaseText = 'ขั้นที่ 2: วางฝ่ามือแนบชิดหน้าขา มืออีกข้างจับต้นแขน';
  } else if (cycle < 40) {
    armPlace = 1;
    const holdElapsed = cycle - 25;
    holdFactor = holdElapsed < 2.5 ? smoothWave((holdElapsed / 2.5) * Math.PI) : 1;
    massagePulse = Math.sin(holdElapsed * 3.0) * 0.5 + 0.5;
    breath = 0.7 + massagePulse * 0.25;
    const countSec = Math.min(10, Math.max(1, Math.floor(holdElapsed) + 1));
    phaseText = `ขั้นที่ 3: หันหน้าด้านอ่อนแรง บีบนวดต้นแขน (${countSec}/10 วิ)`;
  } else if (cycle < 48) {
    const p = (cycle - 40) / 8;
    armPlace = 1 - p * 0.7;
    holdFactor = 1 - p;
    breath = 0.85 * (1 - p);
    phaseText = 'ขั้นที่ 4: ค่อย ๆ คลายออก กลับสู่ท่าเตรียม';
  } else {
    armPlace = 0.3 * Math.max(0, 1 - (cycle - 48) / 4);
    breath = Math.sin(tSec * 1.2) * 0.18 + 0.2;
    phaseText = 'ขั้นที่ 4: ผ่อนคลายหัวไหล่ หายใจเข้าออกช้า ๆ';
  }

  return {
    ...base,
    torsoY: -holdFactor * 2,
    torsoScaleX: 1 + breath * 0.03,
    headX: holdFactor * 12,
    headTilt: holdFactor * 7,
    // Affected (right side on screen) palm stays grounded straight down along thigh/shin
    rUpperArm: lerp(-10, -4, armPlace),
    rForearm: lerp(14, 4, armPlace),
    rWrist: lerp(0, 14, armPlace),
    // Supporting (left side on screen) arm reaches across to hold & gently massage right upper arm
    lUpperArm: lerp(22, 62 + massagePulse * 5 * holdFactor, armPlace),
    lForearm: lerp(-34, -108 - massagePulse * 6 * holdFactor, armPlace),
    lWrist: lerp(0, -18, armPlace),
    eyesClosed: naturalBlink,
    mouthMode: holdFactor > 0.5 ? 'calm' : 'smile',
    phaseText,
    breathRing: breath,
  };
}

interface AiPoseCharacterProps {
  poseId: number;
  poseTitle: string;
  isPaused: boolean;
  secondsLeft?: number;
  durationSec?: number;
}

export function AiPoseCharacter({
  poseId,
  poseTitle,
  isPaused,
  secondsLeft,
  durationSec,
}: AiPoseCharacterProps) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setElapsedSec(0);
  }, [poseId]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isPaused || prefersReduced) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setElapsedSec((prev) => prev + dt);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, poseId]);

  const roundElapsedSec =
    secondsLeft !== undefined && durationSec !== undefined
      ? Math.max(0, durationSec - secondsLeft)
      : undefined;

  const rig = computePoseRig(poseId, elapsedSec, roundElapsedSec);

  // Coordinate space: viewBox 0 0 360 460, character centered around x=180
  const hipBaseY = 262;
  const shoulderBaseY = 172 + rig.torsoY + rig.shoulderY;
  const lShoulder = { x: 180 + rig.lShoulderX, y: shoulderBaseY };
  const rShoulder = { x: 180 + rig.rShoulderX, y: shoulderBaseY };

  const upperArmLen = 58;
  const forearmLen = 54;

  const lElbow = limbEnd(lShoulder.x, lShoulder.y, upperArmLen, rig.lUpperArm);
  const lWrist = limbEnd(lElbow.x, lElbow.y, forearmLen, rig.lUpperArm + rig.lForearm);

  const rElbow = limbEnd(rShoulder.x, rShoulder.y, upperArmLen, rig.rUpperArm);
  const rWrist = limbEnd(rElbow.x, rElbow.y, forearmLen, rig.rUpperArm + rig.rForearm);

  // Head position anchored smoothly above torso
  const headCx = 180 + rig.headX;
  const headCy = 118 + rig.torsoY + rig.headY;

  // Seated legs geometry (left & right knees move independently!)
  const lHip = { x: 158, y: hipBaseY };
  const rHip = { x: 202, y: hipBaseY };

  const lKnee = {
    x: 146 - rig.lLegExtend * 8,
    y: 306 - rig.lKneeLift * 36 - rig.lLegExtend * 10,
  };
  const rKnee = {
    x: 214 + rig.rLegExtend * 8,
    y: 306 - rig.rKneeLift * 36 - rig.rLegExtend * 10,
  };

  const lFoot = {
    x: 142 - rig.lLegExtend * 26,
    y: 374 - rig.lKneeLift * 34 - rig.lLegExtend * 42,
  };
  const rFoot = {
    x: 218 + rig.rLegExtend * 26,
    y: 374 - rig.rKneeLift * 34 - rig.rLegExtend * 42,
  };

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{
        background:
          'radial-gradient(circle at 50% 34%, #FFFFFF 0%, #EDF5F7 52%, #D7E8ED 100%)',
      }}
    >
      <svg
        viewBox="0 0 360 460"
        className="w-full h-full max-h-[500px]"
        role="img"
        aria-label={`ตัวละคร AI เคลื่อนไหวสาธิตท่า ${poseTitle}`}
      >
        <defs>
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#005A71" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#005A71" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1486A3" />
            <stop offset="100%" stopColor="#005A71" />
          </linearGradient>
          <linearGradient id="pantGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#35505C" />
            <stop offset="100%" stopColor="#22353E" />
          </linearGradient>
          <linearGradient id="chairWood" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D6ECEF" />
            <stop offset="100%" stopColor="#B8D5DC" />
          </linearGradient>
        </defs>

        {/* Subtle Studio Reference Circles */}
        <circle cx="180" cy="210" r="142" fill="none" stroke="#005A71" strokeOpacity="0.06" strokeWidth="1.5" />
        <circle cx="180" cy="210" r="108" fill="none" stroke="#005A71" strokeOpacity="0.06" strokeDasharray="5 7" strokeWidth="1.2" />

        {/* Dynamic Breathing Ring */}
        {rig.breathRing && rig.breathRing > 0.02 ? (
          <circle
            cx="180"
            cy={198 + rig.torsoY}
            r={62 + rig.breathRing * 48}
            fill="rgba(20, 134, 163, 0.06)"
            stroke="#0E7490"
            strokeOpacity={0.22 + rig.breathRing * 0.25}
            strokeWidth="2"
          />
        ) : null}

        {/* Floor Shadow */}
        <ellipse cx="180" cy="392" rx="108" ry="18" fill="url(#floorShadow)" />

        {/* Exercise Chair (Back & Legs) */}
        <g>
          {/* Backrest */}
          <rect
            x="126"
            y="162"
            width="108"
            height="92"
            rx="18"
            fill="url(#chairWood)"
            stroke="#8EB6C2"
            strokeWidth="2"
          />
          {/* Chair Legs */}
          <line x1="130" y1="292" x2="122" y2="384" stroke="#6E95A1" strokeWidth="8" strokeLinecap="round" />
          <line x1="230" y1="292" x2="238" y2="384" stroke="#6E95A1" strokeWidth="8" strokeLinecap="round" />
          {/* Seat */}
          <rect
            x="114"
            y="272"
            width="132"
            height="22"
            rx="11"
            fill="#A6CAD4"
            stroke="#78A3B0"
            strokeWidth="2"
          />
        </g>

        {/* === LOWER BODY (Seated articulated thighs, knees, shins, ankles, feet) === */}
        <g>
          {/* Left Thigh & Shin */}
          <line
            x1={lHip.x}
            y1={lHip.y}
            x2={lKnee.x}
            y2={lKnee.y}
            stroke="url(#pantGrad)"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <line
            x1={lKnee.x}
            y1={lKnee.y}
            x2={lFoot.x}
            y2={lFoot.y}
            stroke="url(#pantGrad)"
            strokeWidth="23"
            strokeLinecap="round"
          />
          {/* Left Shoe / Foot (rotates at ankle!) */}
          <g transform={`translate(${lFoot.x}, ${lFoot.y}) rotate(${rig.lAnkleAngle})`}>
            <ellipse cx="-8" cy="6" rx="18" ry="10" fill="#FFFFFF" stroke="#8EB6C2" strokeWidth="2" />
            <path d="M-24 8 Q-8 14 9 8" stroke="#005A71" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>

          {/* Right Thigh & Shin */}
          <line
            x1={rHip.x}
            y1={rHip.y}
            x2={rKnee.x}
            y2={rKnee.y}
            stroke="url(#pantGrad)"
            strokeWidth="30"
            strokeLinecap="round"
          />
          <line
            x1={rKnee.x}
            y1={rKnee.y}
            x2={rFoot.x}
            y2={rFoot.y}
            stroke="url(#pantGrad)"
            strokeWidth="23"
            strokeLinecap="round"
          />
          {/* Right Shoe / Foot (rotates at ankle!) */}
          <g transform={`translate(${rFoot.x}, ${rFoot.y}) rotate(${rig.rAnkleAngle})`}>
            <ellipse cx="8" cy="6" rx="18" ry="10" fill="#FFFFFF" stroke="#8EB6C2" strokeWidth="2" />
            <path d="M-9 8 Q8 14 24 8" stroke="#005A71" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        </g>

        {/* === UPPER BODY (Torso, Neck, Head) === */}
        <g transform={`translate(180, ${hipBaseY}) rotate(${rig.torsoTilt}) scale(${rig.torsoScaleX}, 1) translate(-180, ${-hipBaseY})`}>
          {/* Hip Base */}
          <rect x="136" y={hipBaseY - 12} width="88" height="32" rx="14" fill="#2A404B" />

          {/* Torso Shirt */}
          <path
            d={`M${132} ${170 + rig.torsoY + rig.shoulderY}
                Q180 ${156 + rig.torsoY + rig.shoulderY} ${228} ${170 + rig.torsoY + rig.shoulderY}
                L218 ${hipBaseY + 2}
                Q180 ${hipBaseY + 12} 142 ${hipBaseY + 2} Z`}
            fill="url(#shirtGrad)"
          />
          {/* Soft Polo Collar Accent */}
          <path
            d={`M160 ${164 + rig.torsoY + rig.shoulderY} L180 ${186 + rig.torsoY + rig.shoulderY} L200 ${164 + rig.torsoY + rig.shoulderY}`}
            fill="none"
            stroke="#D3F1FF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle Waist/Hem Line */}
          <path
            d={`M143 ${hipBaseY - 2} Q180 ${hipBaseY + 6} 217 ${hipBaseY - 2}`}
            fill="none"
            stroke="#81D1F0"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
        </g>

        {/* === LEFT & RIGHT ARTICULATED ARMS === */}
        <g>
          {/* Left Upper Arm & Sleeve */}
          <line
            x1={lShoulder.x}
            y1={lShoulder.y}
            x2={lElbow.x}
            y2={lElbow.y}
            stroke="#F4C7A8"
            strokeWidth="19"
            strokeLinecap="round"
          />
          <line
            x1={lShoulder.x}
            y1={lShoulder.y}
            x2={lerp(lShoulder.x, lElbow.x, 0.56)}
            y2={lerp(lShoulder.y, lElbow.y, 0.56)}
            stroke="#0E7490"
            strokeWidth="24"
            strokeLinecap="round"
          />
          {/* Left Forearm */}
          <line
            x1={lElbow.x}
            y1={lElbow.y}
            x2={lWrist.x}
            y2={lWrist.y}
            stroke="#F4C7A8"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Left Hand */}
          <g transform={`translate(${lWrist.x}, ${lWrist.y}) rotate(${rig.lUpperArm + rig.lForearm + rig.lWrist})`}>
            <ellipse cx="0" cy="4" rx="9" ry="11" fill="#F4C7A8" stroke="#DEAB89" strokeWidth="1.2" />
          </g>

          {/* Right Upper Arm & Sleeve */}
          <line
            x1={rShoulder.x}
            y1={rShoulder.y}
            x2={rElbow.x}
            y2={rElbow.y}
            stroke="#F4C7A8"
            strokeWidth="19"
            strokeLinecap="round"
          />
          <line
            x1={rShoulder.x}
            y1={rShoulder.y}
            x2={lerp(rShoulder.x, rElbow.x, 0.56)}
            y2={lerp(rShoulder.y, rElbow.y, 0.56)}
            stroke="#0E7490"
            strokeWidth="24"
            strokeLinecap="round"
          />
          {/* Right Forearm */}
          <line
            x1={rElbow.x}
            y1={rElbow.y}
            x2={rWrist.x}
            y2={rWrist.y}
            stroke="#F4C7A8"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Right Hand */}
          <g transform={`translate(${rWrist.x}, ${rWrist.y}) rotate(${rig.rUpperArm + rig.rForearm + rig.rWrist})`}>
            <ellipse cx="0" cy="4" rx="9" ry="11" fill="#F4C7A8" stroke="#DEAB89" strokeWidth="1.2" />
          </g>
        </g>

        {/* === NECK & HEAD === */}
        <g transform={`translate(${headCx}, ${headCy}) rotate(${rig.headTilt}) translate(${-headCx}, ${-headCy})`}>
          {/* Neck */}
          <rect
            x={headCx - 12}
            y={headCy + 26}
            width="24"
            height="32"
            rx="10"
            fill="#EAC0A3"
          />
          {/* Ears */}
          <circle cx={headCx - 31} cy={headCy + 4} r="7" fill="#EAC0A3" />
          <circle cx={headCx + 31} cy={headCy + 4} r="7" fill="#EAC0A3" />
          {/* Head Base */}
          <ellipse cx={headCx} cy={headCy} rx="31" ry="35" fill="#F6CDAF" />
          {/* Friendly Short Hair */}
          <path
            d={`M${headCx - 32} ${headCy - 2}
                C${headCx - 34} ${headCy - 40}, ${headCx + 34} ${headCy - 40}, ${headCx + 32} ${headCy - 2}
                C${headCx + 24} ${headCy - 18}, ${headCx - 18} ${headCy - 20}, ${headCx - 32} ${headCy - 2} Z`}
            fill="#28363D"
          />
          {/* Soft Eyebrows */}
          <path
            d={`M${headCx - 19} ${headCy - 10} Q${headCx - 12} ${headCy - 14} ${headCx - 6} ${headCy - 10}`}
            fill="none"
            stroke="#28363D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d={`M${headCx + 6} ${headCy - 10} Q${headCx + 12} ${headCy - 14} ${headCx + 19} ${headCy - 10}`}
            fill="none"
            stroke="#28363D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Eyes */}
          {rig.eyesClosed ? (
            <>
              <path
                d={`M${headCx - 17} ${headCy - 1} Q${headCx - 12} ${headCy + 3} ${headCx - 7} ${headCy - 1}`}
                fill="none"
                stroke="#1E2930"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d={`M${headCx + 7} ${headCy - 1} Q${headCx + 12} ${headCy + 3} ${headCx + 17} ${headCy - 1}`}
                fill="none"
                stroke="#1E2930"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx={headCx - 12} cy={headCy - 1} r="3.2" fill="#1E2930" />
              <circle cx={headCx + 12} cy={headCy - 1} r="3.2" fill="#1E2930" />
              <circle cx={headCx - 11} cy={headCy - 2.2} r="1" fill="#FFFFFF" />
              <circle cx={headCx + 13} cy={headCy - 2.2} r="1" fill="#FFFFFF" />
            </>
          )}
          {/* Subtle Warm Cheeks */}
          <ellipse cx={headCx - 18} cy={headCy + 10} rx="5.5" ry="3" fill="#F29F8F" opacity="0.38" />
          <ellipse cx={headCx + 18} cy={headCy + 10} rx="5.5" ry="3" fill="#F29F8F" opacity="0.38" />
          {/* Mouth Expression */}
          {rig.mouthMode === 'wide' ? (
            <path
              d={`M${headCx - 13} ${headCy + 14} Q${headCx} ${headCy + 27} ${headCx + 13} ${headCy + 14} Z`}
              fill="#FFFFFF"
              stroke="#B55B54"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ) : rig.mouthMode === 'pucker' ? (
            <ellipse
              cx={headCx}
              cy={headCy + 17}
              rx="5"
              ry="6"
              fill="#C7675E"
              stroke="#9D4A42"
              strokeWidth="1.5"
            />
          ) : rig.mouthMode === 'calm' ? (
            <path
              d={`M${headCx - 7} ${headCy + 16} Q${headCx} ${headCy + 20} ${headCx + 7} ${headCy + 16}`}
              fill="none"
              stroke="#A35A52"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d={`M${headCx - 9} ${headCy + 15} Q${headCx} ${headCy + 23} ${headCx + 9} ${headCy + 15}`}
              fill="none"
              stroke="#A35A52"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Subtle AI Joint Tracking Nodes on active joints */}
        <g fill="#34D399" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.85">
          <circle cx={lShoulder.x} cy={lShoulder.y} r="3.4" />
          <circle cx={rShoulder.x} cy={rShoulder.y} r="3.4" />
          <circle cx={lElbow.x} cy={lElbow.y} r="3.2" />
          <circle cx={rElbow.x} cy={rElbow.y} r="3.2" />
          <circle cx={lKnee.x} cy={lKnee.y} r="3.2" />
          <circle cx={rKnee.x} cy={rKnee.y} r="3.2" />
        </g>
      </svg>

      {/* Live Movement Phase Pill */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-primary font-label text-label-sm whitespace-nowrap shadow-xs">
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            {isPaused ? 'pause_circle' : 'directions_run'}
          </span>
          <span>{isPaused ? 'หยุดชั่วคราว' : rig.phaseText}</span>
        </span>
      </div>
    </div>
  );
}
