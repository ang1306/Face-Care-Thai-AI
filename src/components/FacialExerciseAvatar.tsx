import { useEffect, useState } from 'react';
import type { FacialExpressionMode } from '../types';

interface FacialExerciseAvatarProps {
  mode: FacialExpressionMode;
  isAnimating?: boolean;
  label?: string;
}

/**
 * Friendly animated SVG face guide that demonstrates mouth, lip, and cheek
 * movements smoothly so patients can mirror the AI prompt in real time.
 */
export function FacialExerciseAvatar({
  mode,
  isAnimating = true,
  label,
}: FacialExerciseAvatarProps) {
  const [activePhase, setActivePhase] = useState(true);

  useEffect(() => {
    if (!isAnimating) {
      setActivePhase(true);
      return;
    }
    setActivePhase(true);
    const interval = window.setInterval(() => {
      setActivePhase((prev) => !prev);
    }, 1500);
    return () => window.clearInterval(interval);
  }, [mode, isAnimating]);

  const effectiveMode: FacialExpressionMode = activePhase ? mode : 'neutral';

  const cheekRx = effectiveMode === 'puff-cheeks' ? 19 : 11;
  const cheekRy = effectiveMode === 'puff-cheeks' ? 16 : 8;
  const cheekOpacity = effectiveMode === 'puff-cheeks' ? 0.55 : 0.18;
  const faceWidth = effectiveMode === 'puff-cheeks' ? 68 : 60;

  const browOffsetY =
    effectiveMode === 'open-mouth' || effectiveMode === 'aa'
      ? -4
      : effectiveMode === 'smile' || effectiveMode === 'ii'
        ? -2
        : 0;

  const renderMouth = () => {
    switch (effectiveMode) {
      case 'open-mouth':
      case 'aa':
        return (
          <g>
            <ellipse
              cx="120"
              cy="158"
              rx={effectiveMode === 'open-mouth' ? 17 : 15}
              ry={effectiveMode === 'open-mouth' ? 21 : 18}
              fill="#7F1D1D"
              stroke="#B45353"
              strokeWidth="4"
            />
            <rect
              x={effectiveMode === 'open-mouth' ? 109 : 111}
              y={effectiveMode === 'open-mouth' ? 140 : 143}
              width={effectiveMode === 'open-mouth' ? 22 : 18}
              height="6"
              rx="2.5"
              fill="#FFFFFF"
              opacity="0.95"
            />
            <ellipse
              cx="120"
              cy={effectiveMode === 'open-mouth' ? 171 : 168}
              rx="10"
              ry="6"
              fill="#EF6F6C"
            />
          </g>
        );
      case 'smile':
      case 'ii':
        return (
          <g>
            <path
              d="M90 148 Q120 176 150 148 Q120 160 90 148 Z"
              fill="#FFFFFF"
              stroke="#C96464"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M98 153 Q120 163 142 153"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <path
              d="M86 144 Q89 150 93 152 M154 144 Q151 150 147 152"
              fill="none"
              stroke="#9C6B52"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.6"
            />
          </g>
        );
      case 'purse-lips':
      case 'ma':
        return (
          <g>
            <path
              d="M97 153 Q120 156 143 153"
              fill="none"
              stroke="#B45353"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M99 153 Q120 153 141 153"
              fill="none"
              stroke="#7F1D1D"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </g>
        );
      case 'puff-cheeks':
        return (
          <g>
            <path
              d="M104 155 Q120 151 136 155"
              fill="none"
              stroke="#B45353"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M72 138 Q62 146 72 155"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M168 138 Q178 146 168 155"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        );
      case 'uu':
        return (
          <g>
            <ellipse
              cx="120"
              cy="155"
              rx="9"
              ry="11"
              fill="#7F1D1D"
              stroke="#B45353"
              strokeWidth="4.5"
            />
          </g>
        );
      case 'pa':
      case 'ba':
        return (
          <g>
            <ellipse
              cx="120"
              cy="155"
              rx={effectiveMode === 'pa' ? 14 : 16}
              ry={effectiveMode === 'pa' ? 9 : 11}
              fill="#7F1D1D"
              stroke="#B45353"
              strokeWidth="4"
            />
            <rect
              x="111"
              y={effectiveMode === 'pa' ? 147 : 146}
              width="18"
              height="4.5"
              rx="2"
              fill="#FFFFFF"
            />
          </g>
        );
      case 'neutral':
      default:
        return (
          <path
            d="M102 153 Q120 159 138 153"
            fill="none"
            stroke="#B45353"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        );
    }
  };

  return (
    <div className="relative w-full aspect-[4/3] max-h-[260px] rounded-lg overflow-hidden border border-light-outline-variant bg-gradient-to-b from-[#E3F1F5] to-[#CFE6EE] flex items-center justify-center">
      {/* Subtle symmetry reference crosshair */}
      <svg
        className="w-full h-full max-w-[260px]"
        viewBox="0 0 240 220"
        role="img"
        aria-label={label ? `ภาพสาธิตใบหน้าท่า${label}` : 'ภาพสาธิตการขยับใบหน้า'}
      >
        <line
          x1="120"
          y1="18"
          x2="120"
          y2="202"
          stroke="#005A71"
          strokeWidth="1"
          strokeDasharray="4 5"
          opacity="0.22"
        />

        {/* Soft glow ring behind head */}
        <circle cx="120" cy="112" r="88" fill="#FFFFFF" opacity="0.45" />

        {/* Shoulders */}
        <path
          d="M52 220 C60 184 86 174 120 174 C154 174 180 184 188 220 Z"
          fill="#005A71"
          opacity="0.9"
        />
        <path
          d="M104 174 L120 194 L136 174"
          fill="#FFFFFF"
          opacity="0.25"
        />

        {/* Neck */}
        <rect x="104" y="158" width="32" height="28" rx="10" fill="#ECC09F" />

        {/* Ears */}
        <ellipse
          cx={120 - faceWidth + 1}
          cy="110"
          rx="9"
          ry="15"
          fill="#ECC09F"
        />
        <ellipse
          cx={120 + faceWidth - 1}
          cy="110"
          rx="9"
          ry="15"
          fill="#ECC09F"
        />

        {/* Face Base */}
        <ellipse
          cx="120"
          cy="110"
          rx={faceWidth}
          ry="70"
          fill="#F6D1B2"
          stroke="#D4A37E"
          strokeWidth="2"
          className="transition-all duration-500 ease-in-out"
        />

        {/* Hair */}
        <path
          d="M60 100 C60 44 180 44 180 100 C174 72 150 62 120 62 C90 62 66 72 60 100 Z"
          fill="#2D3748"
        />

        {/* Eyebrows */}
        <path
          d={`M82 ${90 + browOffsetY} Q95 ${83 + browOffsetY} 107 ${89 + browOffsetY}`}
          fill="none"
          stroke="#2D3748"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="transition-all duration-500"
        />
        <path
          d={`M133 ${89 + browOffsetY} Q145 ${83 + browOffsetY} 158 ${90 + browOffsetY}`}
          fill="none"
          stroke="#2D3748"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="transition-all duration-500"
        />

        {/* Eyes */}
        <g>
          <ellipse cx="95" cy="105" rx="7" ry="6" fill="#FFFFFF" />
          <circle cx="95" cy="105" r="3.6" fill="#1F2937" />
          <circle cx="96.5" cy="103.5" r="1.1" fill="#FFFFFF" />

          <ellipse cx="145" cy="105" rx="7" ry="6" fill="#FFFFFF" />
          <circle cx="145" cy="105" r="3.6" fill="#1F2937" />
          <circle cx="146.5" cy="103.5" r="1.1" fill="#FFFFFF" />
        </g>

        {/* Cheeks */}
        <ellipse
          cx={effectiveMode === 'puff-cheeks' ? 76 : 82}
          cy="132"
          rx={cheekRx}
          ry={cheekRy}
          fill={effectiveMode === 'puff-cheeks' ? '#7DD3FC' : '#F28B82'}
          opacity={cheekOpacity}
          className="transition-all duration-500 ease-in-out"
        />
        <ellipse
          cx={effectiveMode === 'puff-cheeks' ? 164 : 158}
          cy="132"
          rx={cheekRx}
          ry={cheekRy}
          fill={effectiveMode === 'puff-cheeks' ? '#7DD3FC' : '#F28B82'}
          opacity={cheekOpacity}
          className="transition-all duration-500 ease-in-out"
        />

        {/* Nose */}
        <path
          d="M120 112 L117 129 Q120 132 125 129"
          fill="none"
          stroke="#C8936E"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Animated Mouth */}
        <g className="transition-all duration-500">{renderMouth()}</g>
      </svg>

      {/* Top-Left AI Label */}
      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-inverse-surface/85 text-light-inverse-on-surface font-label text-label-sm">
        <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
        <span>{activePhase && mode !== 'neutral' ? `กำลังสาธิต: ${label ?? mode}` : 'ท่าพักผ่อน'}</span>
      </span>
    </div>
  );
}
