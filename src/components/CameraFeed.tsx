import { useCallback, useEffect, useRef, useState } from 'react';
import { SafeImage } from './SafeImage';

interface CameraFeedProps {
  fallbackSrc?: string;
  alt: string;
  imgClassName?: string;
  showToggleButton?: boolean;
  compactToggle?: boolean;
  autoStart?: boolean;
  onLiveChange?: (live: boolean) => void;
}

export function CameraFeed({
  fallbackSrc,
  alt,
  imgClassName = 'w-full h-full object-cover object-top',
  showToggleButton = true,
  compactToggle = false,
  autoStart = false,
  onLiveChange,
}: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const [isLive, setIsLive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsLive(false);
    onLiveChange?.(false);
  }, [onLiveChange]);

  const startCamera = useCallback(async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('อุปกรณ์ไม่รองรับกล้อง');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setIsLive(true);
      onLiveChange?.(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      if (!mountedRef.current) return;
      setErrorMsg('อนุญาตกล้องเพื่อติดตามท่าทาง');
      setIsLive(false);
      onLiveChange?.(false);
    }
  }, [onLiveChange]);

  useEffect(() => {
    mountedRef.current = true;
    if (autoStart) {
      void startCamera();
    }
    return () => {
      mountedRef.current = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [autoStart, startCamera]);

  const toggleCamera = () => {
    if (isLive) {
      stopCamera();
    } else {
      void startCamera();
    }
  };

  return (
    <>
      {isLive ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`${imgClassName} -scale-x-100`}
        />
      ) : fallbackSrc ? (
        <SafeImage
          src={fallbackSrc}
          alt={alt}
          className={imgClassName}
          fallbackIcon="videocam"
          fallbackLabel={errorMsg ?? 'กำลังเปิดกล้อง...'}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="w-full h-full flex flex-col items-center justify-center gap-1 bg-light-inverse-surface text-light-inverse-on-surface px-1 text-center"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            videocam
          </span>
          <span className="font-label text-[10px] leading-tight">
            {errorMsg ?? 'กำลังเปิดกล้อง'}
          </span>
        </div>
      )}

      {showToggleButton && (
        <button
          type="button"
          onClick={toggleCamera}
          aria-label={isLive ? 'ปิดกล้องจริง' : 'เปิดกล้องจริง'}
          className={
            compactToggle
              ? 'absolute top-1 right-1 z-10 w-6 h-6 rounded-full bg-light-inverse-surface/85 text-light-inverse-on-surface flex items-center justify-center cursor-pointer hover:bg-light-inverse-surface'
              : 'absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-inverse-surface/90 text-light-inverse-on-surface font-label text-label-sm cursor-pointer hover:bg-light-inverse-surface whitespace-nowrap shrink-0'
          }
        >
          <span
            className={`material-symbols-outlined ${compactToggle ? 'text-[14px]' : 'text-[16px]'}`}
            aria-hidden="true"
          >
            {isLive ? 'videocam_off' : 'videocam'}
          </span>
          {!compactToggle && <span>{isLive ? 'ปิดกล้อง' : 'เปิดกล้องจริง'}</span>}
        </button>
      )}

      {!isLive && !showToggleButton && errorMsg && (
        <button
          type="button"
          onClick={() => void startCamera()}
          aria-label="ลองเปิดกล้องอีกครั้ง"
          className="absolute top-1 right-1 z-10 w-6 h-6 rounded-full bg-light-inverse-surface/85 text-light-inverse-on-surface flex items-center justify-center cursor-pointer hover:bg-light-inverse-surface"
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            refresh
          </span>
        </button>
      )}

      {errorMsg && showToggleButton && !compactToggle && (
        <div className="absolute top-12 right-3 z-10 rounded-md bg-light-inverse-surface/90 text-light-inverse-on-surface px-2.5 py-1 font-label text-label-sm">
          {errorMsg}
        </div>
      )}
    </>
  );
}
