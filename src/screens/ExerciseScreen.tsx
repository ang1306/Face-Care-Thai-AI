import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AiPoseCharacter } from '../components/AiPoseCharacter';
import { CameraFeed } from '../components/CameraFeed';
import {
  ASSETS,
  POINTS_PER_EXERCISE_ROUND,
  RUESI_POSES,
  STROKE_EXERCISE_META,
} from '../data/constants';
import { useThaiSpeech } from '../hooks/useThaiSpeech';
import type { SessionResult } from '../types';

interface ExerciseScreenProps {
  onBack: () => void;
  onCompleteSession: (result: SessionResult) => void;
}

export function ExerciseScreen({ onBack, onCompleteSession }: ExerciseScreenProps) {
  const [poseIndex, setPoseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(RUESI_POSES[0].durationSec);
  const [isPaused, setIsPaused] = useState(false);

  const { isSpeaking, isMuted, speak, stop, toggleMute } = useThaiSpeech();
  const firedCuesRef = useRef<Set<number>>(new Set());

  const totalRounds = RUESI_POSES.length;
  const safeIndex = Math.min(totalRounds - 1, Math.max(0, poseIndex));
  const currentPose = RUESI_POSES[safeIndex];
  const poseNumber = safeIndex + 1;
  const elapsedSec = Math.max(0, currentPose.durationSec - secondsLeft);
  const posePoints = Number(
    ((currentPose.accuracyPercent / 100) * POINTS_PER_EXERCISE_ROUND).toFixed(1),
  );
  const progressWidth = (poseNumber / totalRounds) * 100;

  // Determine which step (0..3) is currently active during the 60-second round
  const activeStepIndex =
    elapsedSec < 15 ? 0 : elapsedSec < 25 ? 1 : elapsedSec < 40 ? 2 : 3;

  // Full voice explanation script for the current round
  const fullRoundScript = useMemo(() => {
    const cleanTitle = currentPose.title.replace(/\s*\(.*?\)\s*/, '');
    return `รอบที่ ${poseNumber} จาก ${totalRounds} ${cleanTitle}ค่ะ มีเวลา 60 วินาทีนะคะ ขั้นที่ 1 ${currentPose.steps[0] ?? ''}`;
  }, [currentPose, poseNumber, totalRounds]);

  // Replay script reads all steps concisely when user taps "ฟังเสียง AI"
  const replayAllStepsScript = useMemo(() => {
    return `${STROKE_EXERCISE_META.poseName.split(' (')[0]} รอบที่ ${poseNumber}ค่ะ ${currentPose.steps
      .map((s, idx) => `ขั้นที่ ${idx + 1} ${s}`)
      .join(' ')}`;
  }, [currentPose.steps, poseNumber]);

  const goToPose = useCallback(
    (nextIndex: number) => {
      stop();
      firedCuesRef.current.clear();
      const clamped = Math.min(totalRounds - 1, Math.max(0, nextIndex));
      setPoseIndex(clamped);
      setSecondsLeft(RUESI_POSES[clamped].durationSec);
      setIsPaused(false);
    },
    [stop, totalRounds],
  );

  const handleNext = useCallback(() => {
    if (safeIndex < totalRounds - 1) {
      goToPose(safeIndex + 1);
      return;
    }
    stop();
    const perPoseScores = RUESI_POSES.map((pose) =>
      Number(((pose.accuracyPercent / 100) * POINTS_PER_EXERCISE_ROUND).toFixed(2)),
    );
    const totalEarned = Number(
      perPoseScores.reduce((sum, val) => sum + val, 0).toFixed(1),
    );
    const avgAcc = Math.round(
      RUESI_POSES.reduce((sum, pose) => sum + pose.accuracyPercent, 0) /
        totalRounds,
    );
    onCompleteSession({
      pointsEarned: totalEarned,
      averageAccuracy: avgAcc,
      completedPoses: totalRounds,
      perPoseScores,
    });
  }, [goToPose, onCompleteSession, safeIndex, stop, totalRounds]);

  // Announce start of each round automatically
  useEffect(() => {
    firedCuesRef.current.clear();
    speak(fullRoundScript);
  }, [fullRoundScript, safeIndex, speak]);

  // Speak step-by-step cues synchronized with the 60-second timer
  useEffect(() => {
    if (isPaused) return;
    if (firedCuesRef.current.has(secondsLeft)) return;

    const cueMap: Record<number, string> = {
      45: `ขั้นที่ 2 ค่ะ ${currentPose.steps[1] ?? ''}`,
      35: `ขั้นที่ 3 ค่ะ ${currentPose.steps[2] ?? ''}`,
      20: `ขั้นที่ 4 ค่ะ ${currentPose.steps[3] ?? ''}`,
      10: 'เหลือเวลาอีก 10 วินาทีค่ะ ผ่อนคลายหัวไหล่และหายใจเข้าออกตามสบายนะคะ',
    };

    const cue = cueMap[secondsLeft];
    if (cue) {
      firedCuesRef.current.add(secondsLeft);
      speak(cue);
    }
  }, [currentPose.steps, isPaused, secondsLeft, speak]);

  // 60-second countdown timer
  useEffect(() => {
    if (isPaused) return;
    if (secondsLeft <= 0) {
      handleNext();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [handleNext, isPaused, secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTimer = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="min-h-screen w-full py-gutter-md flex flex-col gap-gutter-md">
      {/* Top Bar with Round Progress & Mute Toggle */}
      <header className="px-gutter-md flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => {
            stop();
            onBack();
          }}
          aria-label="ย้อนกลับ"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <div className="flex flex-col items-center text-center min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
            {STROKE_EXERCISE_META.seriesTitle}
          </span>
          <h1 className="font-title text-title-lg text-light-on-surface truncate max-w-full">
            {currentPose.title}
          </h1>
        </div>

        <div className="flex items-center gap-gutter-xs shrink-0">
          <span
            role="status"
            className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-primary/10 text-light-primary font-mono text-label-sm tabular-nums whitespace-nowrap"
          >
            {poseNumber}/{totalRounds}
          </span>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'เปิดเสียงอธิบาย' : 'ปิดเสียงอธิบาย'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full border cursor-pointer shrink-0 ${
              isMuted
                ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant'
                : 'bg-light-primary/10 text-light-primary border-light-primary/30'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isMuted ? 'volume_off' : 'volume_up'}
            </span>
          </button>
        </div>
      </header>

      {/* Round Progress Strip */}
      <div className="px-gutter-md">
        <div
          className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden"
          role="progressbar"
          aria-valuenow={poseNumber}
          aria-valuemin={1}
          aria-valuemax={totalRounds}
        >
          <div
            className="h-full bg-light-primary rounded-full transition-all duration-300"
            style={{ width: `${progressWidth}%` }}
          />
        </div>
      </div>

      {/* Large Edge-to-Edge Articulated AI Character Demonstration Stage with Corner Patient Camera PiP */}
      <section className="relative w-full flex-1 min-h-[400px] overflow-hidden bg-light-surface-container-low border-y border-light-outline-variant">
        <AiPoseCharacter
          poseId={currentPose.id}
          poseTitle={currentPose.title}
          isPaused={isPaused}
          secondsLeft={secondsLeft}
          durationSec={currentPose.durationSec}
        />

        {/* Top-Left AI Demo & Timer Badge */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-gutter-xs z-10">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-primary font-label text-label-sm">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              smart_toy
            </span>
            <span>{isPaused ? 'หยุดสาธิตชั่วคราว' : 'ตัวละคร AI กำลังสาธิต'}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setIsPaused((prev) => {
                const next = !prev;
                if (next) stop();
                return next;
              });
            }}
            aria-label={isPaused ? 'นับเวลาต่อ' : 'หยุดเวลาชั่วคราว'}
            className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-secondary font-mono text-label-sm tabular-nums cursor-pointer"
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              {isPaused ? 'play_arrow' : 'pause'}
            </span>
            <span>{formattedTimer}</span>
          </button>
        </div>

        {/* Small Corner Patient Camera Tracking Feed (PiP - Always On) */}
        <div className="absolute top-3 right-3 w-[88px] h-[104px] rounded-md overflow-hidden bg-light-surface-container-highest border-2 border-success z-10">
          <CameraFeed
            fallbackSrc={ASSETS.patientExerciseCam}
            alt="กล้องจับใบหน้าและท่าทางผู้ป่วยเปิดตลอดเวลา"
            imgClassName="w-full h-full object-cover object-center"
            autoStart
            showToggleButton={false}
          />
          <div className="absolute bottom-1 left-1 right-1 flex items-center justify-center gap-1 px-1 py-0.5 rounded bg-light-inverse-surface/90 text-light-inverse-on-surface font-mono text-label-sm tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-success shrink-0" />
            <span>{currentPose.accuracyPercent}%</span>
          </div>
        </div>

        {/* Always-On Tracking Verification Pill */}
        <div className="absolute bottom-3 left-3 right-3 bg-success text-on-success rounded-md px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs min-w-0">
            <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
              verified
            </span>
            <span className="font-label text-label-sm truncate">
              ตรงท่า {currentPose.accuracyPercent}% • เวลา {currentPose.durationSec} วินาที
            </span>
          </div>
          <span className="font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap">
            +{posePoints} / {POINTS_PER_EXERCISE_ROUND} คะแนน
          </span>
        </div>
      </section>

      {/* AI Voice Guidance Card */}
      <div className="mx-gutter-md flex items-center justify-between gap-gutter-sm rounded-lg bg-light-primary/10 border border-light-primary/25 px-gutter-md py-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span
            className={`material-symbols-outlined text-[24px] text-light-primary shrink-0 ${
              isSpeaking ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          >
            record_voice_over
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-light-primary">
              {isMuted
                ? 'ปิดเสียงอธิบายชั่วคราว'
                : isSpeaking
                  ? 'กำลังอธิบายขั้นตอน...'
                  : 'เสียงอธิบายขั้นตอนอัตโนมัติ'}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant truncate">
              กำลังอยู่ในขั้นที่ {activeStepIndex + 1} • กดฟังทุกขั้นตอนซ้ำได้
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => speak(replayAllStepsScript, { force: true })}
          className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            replay
          </span>
          <span>ฟังเสียง AI</span>
        </button>
      </div>

      {/* Step-by-Step Instructions Card with Active Step Highlight */}
      <article className="mx-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-sm text-light-primary">
            ขั้นตอนการฝึก {STROKE_EXERCISE_META.poseName}
          </span>
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0 whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>ทำซ้ำ {totalRounds} รอบ</span>
          </span>
        </div>
        <ol className="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface">
          {currentPose.steps.map((step, i) => {
            const isActive = i === activeStepIndex;
            const isDone = i < activeStepIndex;
            return (
              <li
                key={i}
                className={`flex items-start gap-2 rounded-md px-2.5 py-2 transition-colors duration-200 ${
                  isActive
                    ? 'bg-light-primary/10 border border-light-primary/30 font-medium text-light-on-surface'
                    : isDone
                      ? 'bg-success-container/30 text-light-on-surface-variant'
                      : 'text-light-on-surface-variant'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-[12px] shrink-0 mt-0.5 ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary'
                      : isDone
                        ? 'bg-success text-on-success'
                        : 'bg-light-surface-container-high text-light-on-surface-variant'
                  }`}
                >
                  {isDone ? '✓' : i + 1}
                </span>
                <span>{step}</span>
              </li>
            );
          })}
        </ol>
      </article>

      {/* Precautions & Contraindications from DTAM */}
      <article className="mx-gutter-md bg-warning-container/35 border border-warning/40 rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
        <div className="flex items-center gap-gutter-xs text-on-warning-container">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            warning
          </span>
          <span className="font-label text-label-sm">ข้อควรระวังและข้อห้าม (กรมการแพทย์แผนไทยฯ)</span>
        </div>
        <ul className="flex flex-col gap-1 font-body text-label-sm text-light-on-surface list-disc list-inside">
          {STROKE_EXERCISE_META.precautions.map((item, i) => (
            <li key={`p-${i}`}>{item}</li>
          ))}
        </ul>
        <p className="font-body text-label-sm text-light-on-surface-variant pt-1">
          <strong>ข้อห้าม:</strong> {STROKE_EXERCISE_META.contraindications.join(' • ')}
        </p>
      </article>

      {/* Step Navigation Controls */}
      <footer className="px-gutter-md grid grid-cols-[auto_1fr] gap-gutter-sm pt-gutter-xs">
        <button
          type="button"
          onClick={() => goToPose(safeIndex - 1)}
          disabled={safeIndex === 0}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-md py-gutter-sm rounded-lg bg-light-surface-container-high text-light-on-surface font-label text-label-lg border border-light-outline-variant hover:bg-light-surface-container-highest cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            chevron_left
          </span>
          <span>รอบก่อนหน้า</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
        >
          <span>
            {poseNumber < totalRounds
              ? `ทำรอบถัดไป (${poseNumber}/${totalRounds})`
              : `สรุปคะแนนสะสม (ครบ ${totalRounds} รอบ)`}
          </span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </footer>
    </div>
  );
}
