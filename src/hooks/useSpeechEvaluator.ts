import { useCallback, useEffect, useRef, useState } from 'react';

export interface SpeechEvalResult {
  score: number;
  passed: boolean;
  peakCount: number;
  voicedMs: number;
  transcript: string;
  feedback: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const SYLLABLE_MATCH_MAP: Record<string, string[]> = {
  อา: ['อา', 'อ่า', 'อ้า', 'อ๊า', 'อ๋า', 'a', 'aa'],
  อี: ['อี', 'อี่', 'อี้', 'อี๊', 'อี๋', 'e', 'ee', 'i', 'ii'],
  อู: ['อู', 'อู่', 'อู้', 'อู๊', 'อู๋', 'u', 'uu', 'oo'],
  ปา: ['ปา', 'ป่า', 'ป้า', 'ป๊า', 'ป๋า', 'ป', 'pa', 'baa'],
  มา: ['มา', 'ม่า', 'ม้า', 'ม๊า', 'ม๋า', 'ม', 'ma'],
  บา: ['บา', 'บ่า', 'บ้า', 'บ๊า', 'บ๋า', 'บ', 'ba'],
};

function countMatchedSyllables(transcript: string, targets: string[]): number {
  const normalized = transcript.toLowerCase().replace(/\s+/g, '');
  if (!normalized) return 0;
  let matched = 0;
  for (const target of targets) {
    const variants = SYLLABLE_MATCH_MAP[target] ?? [target];
    if (variants.some((v) => normalized.includes(v))) {
      matched += 1;
    }
  }
  return matched;
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function useSpeechEvaluator() {
  const [isListening, setIsListening] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(0); // 0..100
  const [peakCount, setPeakCount] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [lastResult, setLastResult] = useState<SpeechEvalResult | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);

  // Live metrics stored in refs for accurate final scoring
  const targetsRef = useRef<string[]>([]);
  const transcriptRef = useRef('');
  const peakCountRef = useRef(0);
  const inBurstRef = useRef(false);
  const lastBurstTimeRef = useRef(0);
  const voicedMsRef = useRef(0);
  const maxRmsRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const finalizingRef = useRef(false);
  const onCompleteRef = useRef<((result: SpeechEvalResult) => void) | null>(null);

  const cleanupResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        void audioCtxRef.current.close();
      } catch {
        // Ignore close errors
      }
      audioCtxRef.current = null;
    }
  }, []);

  const stopAndEvaluate = useCallback(() => {
    if (finalizingRef.current) return;
    finalizingRef.current = true;

    const peaks = peakCountRef.current;
    const voicedMs = voicedMsRef.current;
    const maxRms = maxRmsRef.current;
    const transcript = transcriptRef.current.trim();
    const targets = targetsRef.current;

    cleanupResources();
    setIsListening(false);
    setVolumeLevel(0);
    setRemainingSec(0);

    // Compute real audio-based pronunciation effort score (0..100)
    const burstScore = Math.min(1, peaks / Math.max(1, targets.length)) * 45;
    const durationScore = Math.min(1, voicedMs / 1500) * 30;
    const loudnessScore = Math.min(1, maxRms / 0.14) * 25;
    let rawScore = Math.round(burstScore + durationScore + loudnessScore);

    // Blend Thai SpeechRecognition transcript match if browser provided text
    const matched = countMatchedSyllables(transcript, targets);
    if (transcript.length > 0 && targets.length > 0) {
      const textRatio = matched / targets.length;
      rawScore = Math.round(rawScore * 0.55 + textRatio * 100 * 0.45);
    }

    const score = voicedMs < 180 ? Math.min(28, rawScore) : Math.max(15, Math.min(98, rawScore));
    const passed = score >= 60;

    let feedback: string;
    if (voicedMs < 180) {
      feedback = 'ยังไม่ได้ยินเสียงพูดชัดเจน ลองเข้าใกล้ไมโครโฟนแล้วออกเสียงใหม่อีกครั้ง';
    } else if (passed && matched >= targets.length) {
      feedback = `ยอดเยี่ยม! จับเสียงได้ครบทั้ง "${targets.join(' - ')}" ชัดเจน`;
    } else if (passed) {
      feedback = `ได้ยินเสียงชัดเจน (จับจังหวะได้ ${Math.max(1, peaks)}/${targets.length} คำ) ผ่านเกณฑ์!`;
    } else if (peaks < targets.length) {
      feedback = `ได้ยิน ${peaks}/${targets.length} ช่วงเสียง ลองพูดช้า ๆ ชัด ๆ ให้ครบทั้ง ${targets.length} คำ`;
    } else {
      feedback = 'เสียงเบาไปเล็กน้อย ลองเปล่งเสียงให้ดังและชัดเจนขึ้นอีกนิด';
    }

    const result: SpeechEvalResult = {
      score,
      passed,
      peakCount: peaks,
      voicedMs,
      transcript,
      feedback,
    };

    setLastResult(result);
    onCompleteRef.current?.(result);
    onCompleteRef.current = null;
  }, [cleanupResources]);

  const startEvaluation = useCallback(
    async (
      targets: string[],
      onComplete: (result: SpeechEvalResult) => void,
      durationSec = 5,
    ) => {
      cleanupResources();
      setMicError(null);
      setLastResult(null);
      setLiveTranscript('');
      setPeakCount(0);
      setVolumeLevel(0);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setMicError('อุปกรณ์หรือเบราว์เซอร์นี้ไม่รองรับไมโครโฟน');
        return;
      }

      targetsRef.current = targets;
      transcriptRef.current = '';
      peakCountRef.current = 0;
      inBurstRef.current = false;
      lastBurstTimeRef.current = 0;
      voicedMsRef.current = 0;
      maxRmsRef.current = 0;
      lastFrameTimeRef.current = performance.now();
      finalizingRef.current = false;
      onCompleteRef.current = onComplete;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
        streamRef.current = stream;

        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const audioCtx = new AudioContextCtor();
        audioCtxRef.current = audioCtx;
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume();
        }

        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);

        const dataArray = new Float32Array(analyser.fftSize);

        // Start optional Web Speech Recognition (Thai) in parallel
        const RecognitionCtor = getSpeechRecognitionCtor();
        if (RecognitionCtor) {
          try {
            const recognition = new RecognitionCtor();
            recognition.lang = 'th-TH';
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.maxAlternatives = 2;
            recognition.onresult = (event) => {
              let combined = '';
              for (let i = 0; i < event.results.length; i += 1) {
                const alt = event.results[i]?.[0]?.transcript;
                if (alt) combined += `${alt} `;
              }
              transcriptRef.current = combined.trim();
              setLiveTranscript(combined.trim());
            };
            recognition.onerror = () => {
              // Fall back seamlessly to Web Audio energy scoring
            };
            recognition.start();
            recognitionRef.current = recognition;
          } catch {
            // Optional API unavailable
          }
        }

        setIsListening(true);
        setRemainingSec(durationSec);

        const tick = (now: number) => {
          const dt = Math.min(100, Math.max(0, now - lastFrameTimeRef.current));
          lastFrameTimeRef.current = now;

          analyser.getFloatTimeDomainData(dataArray);
          let sumSq = 0;
          for (let i = 0; i < dataArray.length; i += 1) {
            sumSq += dataArray[i] * dataArray[i];
          }
          const rms = Math.sqrt(sumSq / dataArray.length);
          if (rms > maxRmsRef.current) {
            maxRmsRef.current = rms;
          }

          const pct = Math.min(100, Math.round((rms / 0.22) * 100));
          setVolumeLevel(pct);

          const speechThreshold = 0.032;
          const silenceThreshold = 0.018;

          if (rms > speechThreshold) {
            voicedMsRef.current += dt;
            if (!inBurstRef.current && now - lastBurstTimeRef.current > 240) {
              inBurstRef.current = true;
              lastBurstTimeRef.current = now;
              peakCountRef.current += 1;
              setPeakCount(peakCountRef.current);
            }
          } else if (rms < silenceThreshold) {
            inBurstRef.current = false;
          }

          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);

        countdownTimerRef.current = window.setInterval(() => {
          setRemainingSec((prev) => Math.max(0, prev - 1));
        }, 1000);

        autoStopTimerRef.current = window.setTimeout(() => {
          stopAndEvaluate();
        }, durationSec * 1000);
      } catch {
        cleanupResources();
        setIsListening(false);
        setMicError('ไม่สามารถเปิดไมโครโฟนได้ กรุณาอนุญาตการใช้ไมค์ในเบราว์เซอร์');
      }
    },
    [cleanupResources, stopAndEvaluate],
  );

  const resetEvaluation = useCallback(() => {
    cleanupResources();
    setIsListening(false);
    setVolumeLevel(0);
    setPeakCount(0);
    setLiveTranscript('');
    setRemainingSec(0);
    setLastResult(null);
    setMicError(null);
  }, [cleanupResources]);

  useEffect(() => {
    return () => {
      cleanupResources();
    };
  }, [cleanupResources]);

  return {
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
  };
}
