import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export interface FaceLaserScannerHandle {
  samplePoseAsymmetry: () => number | null;
  captureSnapshot: () => string | null;
}

interface FaceLaserScannerProps {
  isScanning: boolean;
  posePassedFlash: boolean;
  allCompleted: boolean;
  statusLabel: string;
  instructionText: string;
  aspectClassName?: string;
  overlayChildren?: ReactNode;
}

const SYMMETRY_NODES: Array<{ cx: number; cy: number; delay: string }> = [
  { cx: 118, cy: 148, delay: '0s' },
  { cx: 182, cy: 148, delay: '0.1s' },
  { cx: 110, cy: 168, delay: '0.2s' },
  { cx: 190, cy: 168, delay: '0.2s' },
  { cx: 150, cy: 168, delay: '0.05s' },
  { cx: 150, cy: 198, delay: '0.3s' },
  { cx: 122, cy: 224, delay: '0.35s' },
  { cx: 178, cy: 224, delay: '0.35s' },
  { cx: 150, cy: 228, delay: '0.15s' },
  { cx: 150, cy: 274, delay: '0.4s' },
  { cx: 92, cy: 196, delay: '0.25s' },
  { cx: 208, cy: 196, delay: '0.25s' },
];

export const FaceLaserScanner = forwardRef<
  FaceLaserScannerHandle,
  FaceLaserScannerProps
>(function FaceLaserScanner(
  {
    isScanning,
    posePassedFlash,
    allCompleted,
    statusLabel,
    instructionText,
    aspectClassName = 'aspect-[3/4] max-h-[340px]',
    overlayChildren,
  },
  ref,
) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    samplePoseAsymmetry: () => {
      const video = videoRef.current;
      if (!video || !isLive || video.readyState < 2 || video.videoWidth === 0) {
        return null;
      }
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return null;

        // Draw centered facial ROI from mirrored video stream
        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const cropSize = Math.min(vw, vh) * 0.68;
        const sx = (vw - cropSize) / 2;
        const sy = (vh - cropSize) * 0.42;
        ctx.translate(size, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, size, size);

        const data = ctx.getImageData(0, 0, size, size).data;
        let diffSum = 0;
        let count = 0;
        const half = size / 2;

        // Compare mirrored left vs right pixel luminance across lower/mid face zone
        for (let y = 14; y < size - 8; y += 1) {
          for (let x = 8; x < half; x += 1) {
            const leftIdx = (y * size + x) * 4;
            const rightIdx = (y * size + (size - 1 - x)) * 4;
            const lumL =
              0.299 * data[leftIdx] +
              0.587 * data[leftIdx + 1] +
              0.114 * data[leftIdx + 2];
            const lumR =
              0.299 * data[rightIdx] +
              0.587 * data[rightIdx + 1] +
              0.114 * data[rightIdx + 2];
            diffSum += Math.abs(lumL - lumR);
            count += 1;
          }
        }

        if (count === 0) return null;
        const meanDiff = diffSum / count; // typical 8..65
        const normalized = Math.round(18 + meanDiff * 1.45);
        return Math.max(22, Math.min(92, normalized));
      } catch {
        return null;
      }
    },
    captureSnapshot: () => {
      const video = videoRef.current;
      if (!video || !isLive || video.readyState < 2 || video.videoWidth === 0) {
        return null;
      }
      try {
        const targetW = 240;
        const targetH = 300;
        const targetRatio = targetW / targetH;
        const vw = video.videoWidth;
        const vh = video.videoHeight;
        const srcRatio = vw / vh;

        let sx = 0;
        let sy = 0;
        let sw = vw;
        let sh = vh;
        if (srcRatio > targetRatio) {
          sw = vh * targetRatio;
          sx = (vw - sw) / 2;
        } else {
          sh = vw / targetRatio;
          sy = (vh - sh) * 0.35;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        ctx.translate(targetW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetW, targetH);
        return canvas.toDataURL('image/jpeg', 0.68);
      } catch {
        return null;
      }
    },
  }), [isLive]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsLive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const toggleCamera = async () => {
    setCameraError(null);
    if (isLive) {
      stopCamera();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('อุปกรณ์ไม่รองรับกล้อง');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setIsLive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError('ไม่สามารถเปิดกล้องได้');
      setIsLive(false);
    }
  };

  const accentHex = posePassedFlash || allCompleted ? '#34D399' : '#38BDF8';
  const accentSoftHex = posePassedFlash || allCompleted ? '#6EE7B7' : '#81D1F0';

  return (
    <section
      className={`relative w-full ${aspectClassName} rounded-lg overflow-hidden scanner-grid-bg border ${
        posePassedFlash
          ? 'border-success'
          : isScanning
            ? 'border-[#38BDF8]'
            : 'border-light-outline-variant'
      } transition-colors duration-200`}
    >
      {/* Live Camera Feed (No sample person photo) */}
      {isLive && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover object-center -scale-x-100"
        />
      )}

      {/* Slight dark scrim when live webcam is active so laser stays readable */}
      {isLive && (
        <div
          className="absolute inset-0 bg-[#0b1920]/25 pointer-events-none"
          aria-hidden="true"
        />
      )}

      {/* Laser Symmetry Sensor Grid & Facial Guide */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 300 360"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Subtle Corner Brackets */}
        <path
          d="M36 74 V46 H64 M236 46 H264 V74 M264 252 V280 H236 M64 280 H36 V252"
          fill="none"
          stroke={accentSoftHex}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={isScanning || posePassedFlash ? '1' : '0.75'}
        />

        {/* Face Alignment Oval */}
        <ellipse
          cx="150"
          cy="176"
          rx="80"
          ry="104"
          fill="none"
          stroke={accentSoftHex}
          strokeWidth={isScanning || posePassedFlash ? '2.2' : '1.6'}
          strokeDasharray={posePassedFlash || allCompleted ? 'none' : '7 5'}
          opacity={posePassedFlash ? '0.95' : '0.8'}
        />

        {/* Vertical Midline Symmetry Axis */}
        <line
          x1="150"
          y1="56"
          x2="150"
          y2="292"
          stroke={accentHex}
          strokeWidth={isScanning ? '1.8' : '1.2'}
          strokeDasharray="4 4"
          opacity="0.88"
        />

        {/* Eye Horizontal Symmetry Line */}
        <line
          x1="78"
          y1="164"
          x2="222"
          y2="164"
          stroke={accentHex}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          opacity="0.72"
        />

        {/* Mouth Horizontal Symmetry Line */}
        <line
          x1="92"
          y1="224"
          x2="208"
          y2="224"
          stroke={accentHex}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          opacity="0.78"
        />

        {/* Minimal Neutral Silhouette Head & Shoulders Hint when webcam is off */}
        {!isLive && (
          <g fill="none" stroke={accentSoftHex} strokeOpacity="0.24" strokeWidth="1.5">
            <path d="M108 170 C108 122 192 122 192 170 C192 214 176 244 150 248 C124 244 108 214 108 170 Z" />
            <path d="M84 316 C92 276 118 262 150 262 C182 262 208 276 216 316" />
          </g>
        )}

        {/* Facial Symmetry Sensor Nodes */}
        {SYMMETRY_NODES.map((node, idx) => (
          <circle
            key={idx}
            cx={node.cx}
            cy={node.cy}
            r={isScanning ? 3.2 : 2.2}
            fill={accentHex}
            opacity={isScanning ? '0.95' : posePassedFlash || allCompleted ? '0.9' : '0.45'}
            className={isScanning ? 'sensor-node-pulse' : undefined}
            style={isScanning ? { animationDelay: node.delay } : undefined}
          />
        ))}
      </svg>

      {/* Moving Laser Sweep Sensor Bar */}
      {!allCompleted && (
        <div
          className="absolute inset-x-0 top-[10%] bottom-[22%] pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <div
            className={`w-full h-full ${isScanning ? 'laser-sweep-active' : 'laser-sweep-idle'}`}
          >
            <div className="relative w-full">
              <div
                className="w-full h-[2.5px]"
                style={{
                  background: `linear-gradient(90deg, transparent 8%, ${accentHex} 50%, transparent 92%)`,
                  boxShadow: `0 0 12px ${accentHex}, 0 0 24px ${accentHex}`,
                }}
              />
              <div
                className="w-full h-10 -mt-10 pointer-events-none"
                style={{
                  background: `linear-gradient(to top, ${
                    posePassedFlash ? 'rgba(52,211,153,0.28)' : 'rgba(56,189,248,0.24)'
                  }, transparent)`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Optional extra overlay (e.g., Celebration Fireworks on Post-Scan Pass) */}
      {overlayChildren}

      {/* Top-Left Live Sensor Status */}
      <div className="absolute top-3 left-3 flex items-center pointer-events-none z-10">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-inverse-surface/90 text-light-inverse-on-surface font-label text-label-sm">
          <span
            className={`w-2 h-2 rounded-full ${
              posePassedFlash || allCompleted ? 'bg-success' : 'bg-[#38BDF8]'
            }`}
          />
          <span>{statusLabel}</span>
        </span>
      </div>

      {/* Top-Right Camera Toggle */}
      <button
        type="button"
        onClick={toggleCamera}
        aria-label={isLive ? 'ปิดกล้องจริง' : 'เปิดกล้องจริง'}
        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-inverse-surface/90 text-light-inverse-on-surface font-label text-label-sm cursor-pointer hover:bg-light-inverse-surface whitespace-nowrap shrink-0"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          {isLive ? 'videocam_off' : 'videocam'}
        </span>
        <span>{isLive ? 'ปิดกล้อง' : 'เปิดกล้องจริง'}</span>
      </button>

      {cameraError && (
        <div className="absolute top-12 right-3 z-10 rounded-md bg-light-inverse-surface/95 text-light-inverse-on-surface px-2.5 py-1 font-label text-label-sm">
          {cameraError}
        </div>
      )}

      {/* Bottom Live Instruction Bar */}
      <div className="absolute bottom-3 left-3 right-3 z-10 bg-light-inverse-surface/90 text-light-inverse-on-surface rounded-md px-gutter-md py-gutter-sm">
        <p className="font-body text-body-md text-center text-balance">{instructionText}</p>
      </div>
    </section>
  );
});
