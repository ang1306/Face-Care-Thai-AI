import { useCallback, useEffect, useState } from 'react';
import { CameraFeed } from '../components/CameraFeed';
import { FacialExerciseAvatar } from '../components/FacialExerciseAvatar';
import { ASSETS, FACIAL_EXERCISES } from '../data/constants';
import { useThaiSpeech } from '../hooks/useThaiSpeech';

interface FacialExerciseScreenProps {
  onBack: () => void;
  onComplete: () => void;
}

export function FacialExerciseScreen({
  onBack,
  onComplete,
}: FacialExerciseScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const safeIndex = Math.min(Math.max(0, currentIndex), FACIAL_EXERCISES.length - 1);
  const currentExercise = FACIAL_EXERCISES[safeIndex];
  const [secondsLeft, setSecondsLeft] = useState(currentExercise.durationSec);
  const [isPaused, setIsPaused] = useState(false);

  const { isSpeaking, isMuted, speak, stop, toggleMute } = useThaiSpeech();

  const isLast = safeIndex >= FACIAL_EXERCISES.length - 1;
  const progressPercent = ((safeIndex + 1) / FACIAL_EXERCISES.length) * 100;

  const advance = useCallback(() => {
    stop();
    if (isLast) {
      onComplete();
    } else {
      setCurrentIndex((idx) => Math.min(idx + 1, FACIAL_EXERCISES.length - 1));
    }
  }, [isLast, onComplete, stop]);

  // Speak AI prompt automatically when moving to each pose
  useEffect(() => {
    setSecondsLeft(currentExercise.durationSec);
    setIsPaused(false);
    speak(currentExercise.voiceScript);
  }, [currentExercise, speak]);

  // Countdown timer that auto-advances when finished
  useEffect(() => {
    if (isPaused) return;
    if (secondsLeft <= 0) {
      advance();
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, isPaused, advance]);

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-gutter-sm">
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
            ขั้นที่ 2/4 • บริหารกล้ามเนื้อใบหน้า
          </span>
          <h1 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">
            ฝึกบริหารใบหน้า
          </h1>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'เปิดเสียง AI' : 'ปิดเสียง AI'}
          className={`inline-flex items-center justify-center w-11 h-11 rounded-full border cursor-pointer shrink-0 ${
            isMuted
              ? 'bg-light-surface-container text-light-on-surface-variant border-light-outline-variant'
              : 'bg-light-primary/10 text-light-primary border-light-primary/30'
          }`}
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {isMuted ? 'volume_off' : 'volume_up'}
          </span>
        </button>
      </header>

      {/* 4-Pose Sequence Bar */}
      <nav
        aria-label="ท่าฝึกบริหารใบหน้า 4 ท่า"
        className="grid grid-cols-4 gap-gutter-xs"
      >
        {FACIAL_EXERCISES.map((item, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                stop();
                setCurrentIndex(idx);
              }}
              className={`flex items-center justify-center gap-0.5 min-h-[38px] px-1 rounded-md font-label text-label-sm cursor-pointer transition-colors duration-200 whitespace-nowrap truncate ${
                isCurrent
                  ? 'bg-light-primary text-light-on-primary ring-2 ring-light-primary/25'
                  : isCompleted
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {isCompleted && (
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  check
                </span>
              )}
              <span className="truncate">{item.title}</span>
            </button>
          );
        })}
      </nav>

      {/* Progress Bar */}
      <div
        className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden"
        role="progressbar"
        aria-valuenow={currentIndex + 1}
        aria-valuemin={1}
        aria-valuemax={FACIAL_EXERCISES.length}
      >
        <div
          className="h-full bg-light-primary rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Animated AI Face Demonstration + Always-on Camera PiP */}
      <section className="relative">
        <FacialExerciseAvatar
          mode={currentExercise.expression}
          isAnimating={!isPaused}
          label={currentExercise.title}
        />

        {/* Compact Always-on Live Camera PiP */}
        <div className="absolute bottom-3 right-3 w-[96px] h-[120px] rounded-md overflow-hidden border-2 border-white shadow-md bg-light-inverse-surface">
          <CameraFeed
            fallbackSrc={ASSETS.patientExerciseCam}
            alt="ภาพกล้องผู้ป่วยฝึกบริหารใบหน้า"
            imgClassName="w-full h-full object-cover object-top"
            autoStart
            showToggleButton={false}
          />
        </div>
      </section>

      {/* AI Voice Guidance Card */}
      <div className="flex items-center justify-between gap-gutter-sm rounded-lg bg-light-primary/10 border border-light-primary/25 px-gutter-md py-gutter-sm">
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
                ? 'ปิดเสียง AI ชั่วคราว'
                : isSpeaking
                  ? 'เสียง AI กำลังพูดแนะนำ...'
                  : 'เสียง AI พร้อมแนะนำท่า'}
            </span>
            <span className="font-body text-[12px] text-light-on-surface-variant truncate">
              กดฟังซ้ำได้ตลอดเวลา
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => speak(currentExercise.voiceScript, { force: true })}
          className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            replay
          </span>
          <span>ฟังเสียง AI</span>
        </button>
      </div>

      {/* Current Exercise Details & Timer */}
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ท่าที่ {currentIndex + 1} จาก {FACIAL_EXERCISES.length}
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {currentExercise.title}
            </h2>
          </div>

          <div className="flex items-center gap-gutter-xs shrink-0">
            <span className="inline-flex items-center justify-center min-w-[60px] px-3 py-1.5 rounded-full bg-light-surface-container-low font-mono text-title-lg text-light-primary tabular-nums">
              {secondsLeft} วิ
            </span>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'เล่นต่อ' : 'พักชั่วคราว'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {isPaused ? 'play_arrow' : 'pause'}
              </span>
            </button>
          </div>
        </div>

        <p className="font-body text-body-lg text-light-on-surface text-pretty">
          {currentExercise.instruction}
        </p>

        <div className="flex items-start gap-gutter-xs rounded-md bg-light-surface-container-low px-gutter-sm py-gutter-xs">
          <span
            className="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5"
            aria-hidden="true"
          >
            tips_and_updates
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {currentExercise.tip}
          </span>
        </div>
      </article>

      {/* Bottom Action Button */}
      <footer className="mt-auto pt-gutter-xs">
        <button
          type="button"
          onClick={advance}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[54px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer transition-colors duration-state-change ease-out"
        >
          <span>
            {isLast
              ? 'เสร็จสิ้น ไปฝึกการพูด'
              : `ทำท่าถัดไป (${currentIndex + 1}/${FACIAL_EXERCISES.length})`}
          </span>
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </footer>
    </div>
  );
}
