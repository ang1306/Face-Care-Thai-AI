import { useCallback, useEffect, useRef, useState } from 'react';

export function useThaiSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const stop = useCallback(() => {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors in restricted browsers
    }
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text: string, options?: { force?: boolean; rate?: number; onEnd?: () => void }) => {
      if (!supported) {
        options?.onEnd?.();
        return;
      }
      if (isMutedRef.current && !options?.force) {
        options?.onEnd?.();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'th-TH';
        utterance.rate = options?.rate ?? 0.85;
        utterance.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const thaiVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith('th'),
        );
        if (thaiVoice) {
          utterance.voice = thaiVoice;
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => {
          setIsSpeaking(false);
          options?.onEnd?.();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          options?.onEnd?.();
        };

        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
        options?.onEnd?.();
      }
    },
    [supported],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next && supported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        setIsSpeaking(false);
      }
      return next;
    });
  }, [supported]);

  useEffect(() => {
    return () => {
      if (supported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
    };
  }, [supported]);

  return {
    supported,
    isSpeaking,
    isMuted,
    speak,
    stop,
    toggleMute,
  };
}
