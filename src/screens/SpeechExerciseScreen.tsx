import { useEffect, useRef, useState } from 'react';
import { CameraFeed } from '../components/CameraFeed';
import { FacialExerciseAvatar } from '../components/FacialExerciseAvatar';
import { ASSETS, SPEECH_EXERCISES } from '../data/constants';
import {
  useSpeechEvaluator,
  type SpeechEvalResult,
} from '../hooks/useSpeechEvaluator';
import { useThaiSpeech } from '../hooks/useThaiSpeech';

interface SpeechExerciseScreenProps {
  onBack: () => void;
  onComplete: (avgScore: number | null) => void;
}

export function SpeechExerciseScreen({
  onBack,
  onComplete,
}: SpeechExerciseScreenProps) {
  const [setIndex, setSetIndex] = useState(0);
  const [completedReps, setCompletedReps] = useState(0);
  const [repScores, setRepScores] = useState<number[]>([]);
  const [allScores, setAllScores] = useState<number[]>([]);
  const [activeSyllableIndex, setActiveSyllableIndex] = useState(0);

  const safeSetIndex = Math.min(Math.max(0, setIndex), SPEECH_EXERCISES.length - 1);
  const currentSet = SPEECH_EXERCISES[safeSetIndex];
  const isLastSet = safeSetIndex >= SPEECH_EXERCISES.length - 1;
  const isSetDone = completedReps >= currentSet.targetReps;
  const allDone = isLastSet && isSetDone;

  const { isSpeaking, isMuted, speak, stop, toggleMute } = useThaiSpeech();
  const {
    isListening,
    volumeLevel,
    peakCount,
    liveTranscript,
    micError,
    remainingSec,
    lastResult,
    startEvaluation,
    stopAndEvaluate,
    resetEvaluation,
  } = useSpeechEvaluator();

  const cycleTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const clearCycle = () => {
    if (cycleTimerRef.current !== null) {
      window.clearInterval(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }
  };

  const clearAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearCycle();
      clearAdvance();
    };
  }, []);

  // Cycle mouth shape through the 3 syllables smoothly
  useEffect(() => {
    setActiveSyllableIndex(0);
    clearCycle();
    cycleTimerRef.current = window.setInterval(() => {
      setActiveSyllableIndex((prev) => (prev + 1) % currentSet.syllables.length);
    }, 1600);
    return () => clearCycle();
  }, [currentSet.syllables.length, safeSetIndex]);

  // Speak AI prompt when entering each speech set
  useEffect(() => {
    speak(currentSet.voiceScript);
  }, [currentSet, speak]);

  const registerPassedRep = (score: number) => {
    const nextRep = completedReps + 1;
    setCompletedReps(nextRep);
    setRepScores((prev) => [...prev, score]);
    setAllScores((prev) => [...prev, score]);

    if (nextRep >= currentSet.targetReps) {
      if (!isLastSet) {
        speak('เก่งมากค่ะ ทำครบ 3 ครั้งแล้ว เตรียมตัวฝึกชุดถัดไปนะคะ');
        clearAdvance();
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          resetEvaluation();
          setSetIndex((s) => Math.min(s + 1, SPEECH_EXERCISES.length - 1));
          setCompletedReps(0);
          setRepScores([]);
        }, 1400);
      } else {
        speak('ยอดเยี่ยมมากค่ะ ฝึกการพูดครบแล้ว กดไปฝึกฤาษีดัดตนได้เลยค่ะ');
      }
    } else {
      speak(`ดีมากค่ะ ได้ ${score} เปอร์เซ็นต์ ลองพูดครั้งที่ ${nextRep + 1} นะคะ`);
    }
  };

  const handleEvalComplete = (result: SpeechEvalResult) => {
    if (result.passed) {
      registerPassedRep(result.score);
    } else {
      speak(
        result.voicedMs < 180
          ? 'ยังไม่ได้ยินเสียงค่ะ ลองพูดใกล้ไมโครโฟนอีกครั้งนะคะ'
          : `ได้ ${result.score} เปอร์เซ็นต์ ลองออกเสียงช้า ๆ ชัด ๆ อีกครั้งนะคะ`,
      );
    }
  };

  const handlePrimaryAction = () => {
    if (allDone) {
      clearAdvance();
      resetEvaluation();
      stop();
      const avg =
        allScores.length > 0
          ? Math.round(allScores.reduce((sum, n) => sum + n, 0) / allScores.length)
          : null;
      onComplete(avg);
      return;
    }

    if (isSetDone) {
      clearAdvance();
      resetEvaluation();
      stop();
      setSetIndex((s) => Math.min(s + 1, SPEECH_EXERCISES.length - 1));
      setCompletedReps(0);
      setRepScores([]);
      return;
    }

    if (isListening) {
      stopAndEvaluate();
      return;
    }

    // Stop AI voice before opening the microphone so it doesn't interfere
    stop();
    const targets = currentSet.syllables.map((s) => s.text);
    void startEvaluation(targets, handleEvalComplete, 5);
  };

  const handleTapSyllable = (idx: number) => {
    if (isListening) return;
    setActiveSyllableIndex(idx);
    speak(currentSet.syllables[idx].text, { force: true, rate: 0.72 });
  };

  const totalUnits = SPEECH_EXERCISES.length * 3;
  const completedUnits = safeSetIndex * 3 + Math.min(completedReps, 3);
  const progressPercent = (completedUnits / totalUnits) * 100;
  const safeSyllableIndex = Math.min(
    Math.max(0, activeSyllableIndex),
    currentSet.syllables.length - 1,
  );
  const activeSyllable = currentSet.syllables[safeSyllableIndex];
  const avgScore =
    repScores.length > 0
      ? Math.round(repScores.reduce((a, b) => a + b, 0) / repScores.length)
      : null;

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => {
            clearAdvance();
            resetEvaluation();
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
            ขั้นที่ 3/4 • ประเมินการออกเสียงด้วยไมค์
          </span>
          <h1 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">
            กิจกรรมฝึกการพูด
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

      {/* 2-Set Switcher */}
      <nav aria-label="ชุดฝึกการพูด" className="grid grid-cols-2 gap-gutter-xs">
        {SPEECH_EXERCISES.map((item, idx) => {
          const isCurrent = idx === safeSetIndex;
          const isDone = idx < safeSetIndex || (idx === safeSetIndex && isSetDone);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                clearAdvance();
                resetEvaluation();
                stop();
                setSetIndex(idx);
                setCompletedReps(0);
                setRepScores([]);
              }}
              className={`flex items-center justify-center gap-1 min-h-[40px] px-2 rounded-md font-label text-label-sm cursor-pointer whitespace-nowrap truncate ${
                isCurrent
                  ? 'bg-light-primary text-light-on-primary ring-2 ring-light-primary/25'
                  : isDone
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {isDone && (
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  check_circle
                </span>
              )}
              <span className="truncate">
                {item.syllables.map((s) => s.text).join('-')}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Overall Speech Progress Bar */}
      <div
        className="w-full h-2 rounded-full bg-light-surface-container-high overflow-hidden"
        role="progressbar"
        aria-valuenow={completedUnits}
        aria-valuemin={0}
        aria-valuemax={totalUnits}
      >
        <div
          className="h-full bg-light-primary rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Animated Mouth Shape Guide + Always-on Camera PiP */}
      <section className="relative">
        <FacialExerciseAvatar
          mode={activeSyllable.expression}
          isAnimating
          label={`เสียง "${activeSyllable.text}"`}
        />

        <div className="absolute bottom-3 right-3 w-[96px] h-[120px] rounded-md overflow-hidden border-2 border-white shadow-md bg-light-inverse-surface">
          <CameraFeed
            fallbackSrc={ASSETS.patientExerciseCam}
            alt="ภาพกล้องผู้ป่วยฝึกออกเสียง"
            imgClassName="w-full h-full object-cover object-top"
            autoStart
            showToggleButton={false}
          />
        </div>
      </section>

      {/* Interactive Syllable Rhythm Cards */}
      <div className="grid grid-cols-3 gap-gutter-sm">
        {currentSet.syllables.map((syllable, idx) => {
          const isActive = idx === safeSyllableIndex;
          return (
            <button
              key={syllable.text}
              type="button"
              onClick={() => handleTapSyllable(idx)}
              disabled={isListening}
              className={`min-h-[64px] rounded-lg border font-headline text-[26px] cursor-pointer disabled:cursor-default transition-all duration-200 ${
                isActive
                  ? 'bg-light-primary text-light-on-primary border-light-primary shadow-sm scale-[1.03]'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary/50'
              }`}
            >
              {syllable.text}
            </button>
          );
        })}
      </div>

      {/* AI Voice Example Bar */}
      <div className="flex items-center justify-between gap-gutter-sm rounded-lg bg-light-primary/10 border border-light-primary/25 px-gutter-md py-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span
            className={`material-symbols-outlined text-[22px] text-light-primary shrink-0 ${
              isSpeaking ? 'animate-pulse' : ''
            }`}
            aria-hidden="true"
          >
            graphic_eq
          </span>
          <span className="font-label text-label-sm text-light-primary truncate">
            {isMuted
              ? 'ปิดเสียง AI ชั่วคราว'
              : isSpeaking
                ? 'AI กำลังเปล่งเสียงเป็นตัวอย่าง...'
                : 'แตะแต่ละคำเพื่อฟังเสียง AI แยกคำ'}
          </span>
        </div>
        <button
          type="button"
          disabled={isListening}
          onClick={() => speak(currentSet.voiceScript, { force: true })}
          className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            replay
          </span>
          <span>ฟังเสียง AI</span>
        </button>
      </div>

      {/* Live Microphone Evaluation Card */}
      <article
        className={`rounded-lg border p-gutter-md flex flex-col gap-gutter-sm transition-colors duration-200 ${
          isListening
            ? 'bg-light-error-container/30 border-light-error'
            : lastResult
              ? lastResult.passed
                ? 'bg-success-container/45 border-success'
                : 'bg-light-secondary-container/40 border-warning'
              : 'bg-light-surface-container-lowest border-light-outline-variant'
        }`}
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${
                isListening
                  ? 'bg-light-error text-light-on-error animate-pulse'
                  : lastResult?.passed
                    ? 'bg-success text-on-success'
                    : lastResult
                      ? 'bg-warning text-on-warning'
                      : 'bg-light-surface-container text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {isListening
                  ? 'mic'
                  : lastResult?.passed
                    ? 'check_circle'
                    : lastResult
                      ? 'graphic_eq'
                      : 'mic_none'}
              </span>
            </span>

            <div className="flex flex-col min-w-0">
              <span className="font-title text-title-lg text-light-on-surface leading-tight">
                {isListening
                  ? `กำลังฟังเสียงพูด... (${remainingSec} วิ)`
                  : lastResult
                    ? lastResult.passed
                      ? 'ประเมินเสียง: ผ่านเกณฑ์'
                      : 'ประเมินเสียง: ลองพูดอีกครั้ง'
                    : 'พร้อมประเมินด้วยไมโครโฟน'}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                {isListening
                  ? `จับจังหวะเสียงได้ ${peakCount}/${currentSet.syllables.length} คำ`
                  : lastResult
                    ? lastResult.feedback
                    : `กดปุ่มด้านล่าง แล้วออกเสียง "${currentSet.syllables.map((s) => s.text).join(' - ')}"`}
              </span>
            </div>
          </div>

          {lastResult && !isListening && (
            <span
              className={`font-mono text-title-lg tabular-nums shrink-0 ${
                lastResult.passed ? 'text-success' : 'text-warning'
              }`}
            >
              {lastResult.score}%
            </span>
          )}
        </div>

        {/* Real-time Audio Volume Meter */}
        {isListening && (
          <div className="flex flex-col gap-1">
            <div className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden">
              <div
                className="h-full rounded-full bg-light-error transition-all duration-75"
                style={{ width: `${Math.max(4, volumeLevel)}%` }}
              />
            </div>
            {liveTranscript && (
              <span className="font-body text-body-md text-light-on-surface truncate">
                เสียงที่ตรวจได้: “{liveTranscript}”
              </span>
            )}
          </div>
        )}

        {/* Transcript display after evaluation */}
        {!isListening && lastResult?.transcript && (
          <div className="rounded-md bg-light-surface-container-lowest/80 px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface">
            ข้อความที่ตรวจจับได้: “{lastResult.transcript}”
          </div>
        )}

        {/* Graceful Mic Permission / Availability Fallback */}
        {micError && (
          <div className="flex flex-col gap-gutter-xs rounded-md bg-light-error-container/60 px-gutter-sm py-2">
            <span className="font-body text-body-md text-light-on-error-container">
              {micError}
            </span>
            <button
              type="button"
              onClick={() => registerPassedRep(70)}
              className="self-start inline-flex items-center gap-1 font-label text-label-sm text-light-primary underline cursor-pointer"
            >
              <span>บันทึกแบบข้ามการใช้ไมค์ชั่วคราว</span>
            </button>
          </div>
        )}
      </article>

      {/* Rep Counter Card */}
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ชุดที่ {safeSetIndex + 1} / {SPEECH_EXERCISES.length}
              {avgScore !== null ? ` • เฉลี่ย ${avgScore}%` : ''}
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              {currentSet.title}
            </h2>
          </div>
          <span className="font-mono text-title-lg text-light-primary tabular-nums shrink-0">
            {completedReps} / {currentSet.targetReps} ครั้ง
          </span>
        </div>

        {/* 3 Repetition Dots with Real Scores */}
        <div className="grid grid-cols-3 gap-gutter-xs">
          {Array.from({ length: currentSet.targetReps }).map((_, idx) => {
            const done = idx < completedReps;
            const repScore = repScores[idx];
            return (
              <div
                key={idx}
                className={`flex items-center justify-center gap-1 min-h-[40px] rounded-md font-label text-label-sm border ${
                  done
                    ? 'bg-success-container text-on-success-container border-success/40'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {done ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <span>{done && repScore !== undefined ? `${repScore}%` : `ครั้งที่ ${idx + 1}`}</span>
              </div>
            );
          })}
        </div>
      </article>

      {/* Bottom Primary Button */}
      <footer className="mt-auto pt-gutter-xs">
        <button
          type="button"
          onClick={handlePrimaryAction}
          className={`w-full inline-flex items-center justify-center gap-gutter-sm min-h-[54px] px-gutter-lg py-gutter-sm rounded-lg font-label text-label-lg cursor-pointer transition-colors duration-state-change ease-out ${
            allDone
              ? 'bg-success text-on-success hover:opacity-95'
              : isListening
                ? 'bg-light-error text-light-on-error hover:opacity-95'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
          }`}
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {allDone
              ? 'arrow_forward'
              : isListening
                ? 'stop_circle'
                : isSetDone
                  ? 'arrow_forward'
                  : 'mic'}
          </span>
          <span>
            {allDone
              ? 'เสร็จสิ้น ไปฝึกท่าแก้แขนขัด (3 รอบ)'
              : isSetDone
                ? 'ไปชุดฝึกถัดไป (ปา - มา - บา)'
                : isListening
                  ? `หยุดและประเมินเสียง (${remainingSec} วิ)`
                  : lastResult && !lastResult.passed
                    ? `ลองออกเสียงอีกครั้ง (${completedReps + 1}/${currentSet.targetReps})`
                    : `เริ่มพูดใส่ไมค์ (${completedReps + 1}/${currentSet.targetReps})`}
          </span>
        </button>
      </footer>
    </div>
  );
}
