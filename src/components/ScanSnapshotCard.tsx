interface ScanSnapshotCardProps {
  label: string;
  image?: string | null;
  score: number;
  variant: 'pre' | 'post';
  passed?: boolean;
  compact?: boolean;
}

export function ScanSnapshotCard({
  label,
  image,
  score,
  variant,
  passed = false,
  compact = false,
}: ScanSnapshotCardProps) {
  const isPost = variant === 'post';
  const accentHex = isPost ? (passed ? '#34D399' : '#FBBF24') : '#38BDF8';
  const accentSoftHex = isPost ? (passed ? '#6EE7B7' : '#FCD34D') : '#81D1F0';
  const badgeClass = isPost
    ? passed
      ? 'bg-success text-on-success'
      : 'bg-warning text-on-warning'
    : 'bg-light-inverse-surface/90 text-light-inverse-on-surface';

  // Subtle schematic mouth line slope when no webcam image was captured
  const mouthSlope = isPost ? (passed ? 0 : 4) : 6;

  return (
    <figure className="relative w-full aspect-[4/5] rounded-md overflow-hidden border border-light-outline-variant scanner-grid-bg">
      {image ? (
        <img
          src={image}
          alt={`ภาพสแกน${label}`}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 160 200"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Corner brackets */}
          <path
            d="M20 38 V22 H36 M124 22 H140 V38 M140 144 V160 H124 M36 160 H20 V144"
            fill="none"
            stroke={accentSoftHex}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.72"
          />
          {/* Midline symmetry axis */}
          <line
            x1="80"
            y1="28"
            x2="80"
            y2="152"
            stroke={accentHex}
            strokeWidth="1.1"
            strokeDasharray="3 3"
            opacity="0.82"
          />
          {/* Neutral face outline */}
          <ellipse
            cx="80"
            cy="92"
            rx="40"
            ry="52"
            fill="none"
            stroke={accentSoftHex}
            strokeWidth="1.5"
            strokeDasharray={isPost && passed ? 'none' : '5 4'}
            opacity="0.85"
          />
          {/* Shoulders silhouette */}
          <path
            d="M40 170 C46 148 62 140 80 140 C98 140 114 148 120 170"
            fill="none"
            stroke={accentSoftHex}
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          {/* Eye symmetry axis + dots */}
          <line
            x1="46"
            y1="82"
            x2="114"
            y2="82"
            stroke={accentHex}
            strokeWidth="1"
            strokeDasharray="2 3"
            opacity="0.65"
          />
          <circle cx="62" cy="82" r="2.6" fill={accentHex} />
          <circle cx="98" cy="82" r="2.6" fill={accentHex} />
          {/* Mouth symmetry line */}
          <line
            x1="58"
            y1={112 - mouthSlope / 2}
            x2="102"
            y2={112 + mouthSlope / 2}
            stroke={accentHex}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="58" cy={112 - mouthSlope / 2} r="2.4" fill={accentHex} />
          <circle cx="102" cy={112 + mouthSlope / 2} r="2.4" fill={accentHex} />
          <circle cx="80" cy="96" r="2" fill={accentHex} opacity="0.7" />
        </svg>
      )}

      {/* Top gradient scrim for legibility */}
      <div
        className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#0b1920]/70 to-transparent pointer-events-none"
        aria-hidden="true"
      />
      {/* Bottom gradient scrim for legibility */}
      <div
        className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0b1920]/85 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Top badge */}
      <span
        className={`absolute top-2 left-2 inline-flex items-center px-2 py-0.5 rounded-full font-label ${
          compact ? 'text-[11px]' : 'text-label-sm'
        } ${badgeClass}`}
      >
        {label}
      </span>

      {/* Camera source icon hint when real photo exists */}
      {image && (
        <span
          className="absolute top-2 right-2 inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0b1920]/70 text-white"
          title="ภาพจากกล้องจริง"
        >
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            photo_camera
          </span>
        </span>
      )}

      {/* Bottom score & source label */}
      <figcaption className="absolute inset-x-2 bottom-2 flex items-end justify-between gap-1 text-white">
        <span className={`font-label text-[11px] text-white/85 truncate`}>
          {image ? 'ภาพกล้องจริง' : 'ภาพเซ็นเซอร์'}
        </span>
        <span
          className={`font-mono ${compact ? 'text-label-sm' : 'text-mono-md'} tabular-nums leading-none`}
        >
          {score}%
        </span>
      </figcaption>
    </figure>
  );
}

interface BeforeAfterComparisonProps {
  preImage?: string | null;
  postImage?: string | null;
  preScore: number;
  postScore: number;
  passed: boolean;
  compact?: boolean;
  onExpand?: () => void;
}

export function BeforeAfterComparison({
  preImage,
  postImage,
  preScore,
  postScore,
  passed,
  compact = false,
  onExpand,
}: BeforeAfterComparisonProps) {
  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex items-center justify-between gap-gutter-xs">
        <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
            compare
          </span>
          <span>เปรียบเทียบภาพก่อนและหลังการฝึก</span>
        </span>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-primary hover:underline cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              zoom_in
            </span>
            <span>ขยายดู</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-gutter-xs">
        <ScanSnapshotCard
          label="ก่อนฝึก"
          image={preImage}
          score={preScore}
          variant="pre"
          compact={compact}
        />
        <ScanSnapshotCard
          label="หลังฝึก"
          image={postImage}
          score={postScore}
          variant="post"
          passed={passed}
          compact={compact}
        />
      </div>
    </div>
  );
}
