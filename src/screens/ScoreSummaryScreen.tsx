import {
  POINTS_PER_EXERCISE_ROUND,
  RUESI_POSES,
  STROKE_EXERCISE_META,
} from '../data/constants';
import type { SessionResult } from '../types';

interface ScoreSummaryScreenProps {
  cumulativeScore: number;
  lastSession: SessionResult;
  onStartNextRound: () => void;
  onGoPostScan: () => void;
  onGoHome: () => void;
}

export function ScoreSummaryScreen({
  cumulativeScore,
  lastSession,
  onStartNextRound,
  onGoPostScan,
  onGoHome,
}: ScoreSummaryScreenProps) {
  const isComplete = cumulativeScore >= 100;
  const displayScore = Math.min(100, Math.max(0, Number(cumulativeScore.toFixed(1))));
  const displayRemaining = Math.max(0, Number((100 - displayScore).toFixed(1)));
  const totalRounds = RUESI_POSES.length;
  const maxSessionPoints = totalRounds * POINTS_PER_EXERCISE_ROUND;
  const displaySessionPoints = lastSession.pointsEarned.toFixed(1);
  const displayAccuracy = lastSession.averageAccuracy;

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-lg flex flex-col justify-between gap-gutter-lg">
      <main className="flex flex-col gap-gutter-md">
        {/* Celebration Header */}
        <header className="flex flex-col items-center text-center gap-gutter-sm pt-gutter-sm">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isComplete
                ? 'bg-success-container text-on-success-container'
                : 'bg-light-primary/10 text-light-primary'
            }`}
          >
            <span
              className="material-symbols-outlined text-[36px] material-symbols-filled"
              aria-hidden="true"
            >
              {isComplete ? 'emoji_events' : 'trending_up'}
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            {isComplete
              ? 'สะสมครบ 100 คะแนนแล้ว!'
              : `ฝึก${STROKE_EXERCISE_META.poseName.split(' (')[0]}ครบ ${totalRounds} รอบแล้ว!`}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {isComplete
              ? 'ถึงเวลาสแกนประเมินความสมมาตรใบหน้าอีกครั้งเพื่อติดตามพัฒนาการ'
              : 'สะสมคะแนนต่อเนื่องให้ครบ 100 คะแนน เพื่อเปิดการประเมินใบหน้าหลังการฝึก'}
          </p>
        </header>

        {/* 100-Point Cumulative Score Card */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-title text-title-lg text-light-on-surface">
              คะแนนสะสมทั้งหมด
            </span>
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap"
            >
              รอบนี้ +{displaySessionPoints} / {maxSessionPoints} คะแนน
            </span>
          </div>

          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-mono text-mono-lg-mobile text-light-primary tabular-nums">
              {displayScore}
            </span>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              / 100 คะแนน
            </span>
          </div>

          {/* 100-Point Progress Bar */}
          <div className="flex flex-col gap-gutter-xs">
            <div
              className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden"
              role="progressbar"
              aria-valuenow={Math.round(displayScore)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isComplete ? 'bg-success' : 'bg-light-primary'
                }`}
                style={{ width: `${displayScore}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-label text-label-sm">
              <span className={isComplete ? 'text-success' : 'text-light-primary'}>
                {isComplete
                  ? 'สะสมครบ 100 คะแนน • พร้อมประเมินใบหน้าอีกครั้ง'
                  : `เหลืออีก ${displayRemaining} คะแนน จะครบ 100 คะแนน`}
              </span>
              <span
                className={`font-mono tabular-nums ${
                  isComplete ? 'text-success' : 'text-light-primary'
                }`}
              >
                {displayScore}%
              </span>
            </div>
          </div>
        </article>

        {/* Session Metrics Breakdown */}
        <section className="grid grid-cols-2 gap-gutter-sm" aria-label="สรุปสถิติการฝึก">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              คะแนนรอบนี้ ({totalRounds} รอบ)
            </span>
            <span className="font-mono text-headline-md text-success tabular-nums">
              {displaySessionPoints} / {maxSessionPoints}
            </span>
            <span className="font-label text-label-sm text-on-success-container">
              สูงสุด {POINTS_PER_EXERCISE_ROUND} คะแนน/รอบ
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ความแม่นยำตามกล้อง
            </span>
            <span className="font-mono text-headline-md text-light-primary tabular-nums">
              {displayAccuracy}%
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ครบทั้ง {lastSession.completedPoses || totalRounds} รอบ
            </span>
          </article>
        </section>

        {/* Scoring Rule & Next Step Note */}
        <div className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-start gap-gutter-sm">
          <span
            className="material-symbols-outlined text-light-primary text-[22px] shrink-0"
            aria-hidden="true"
          >
            info
          </span>
          <p className="font-body text-body-md text-light-on-surface text-pretty">
            เกณฑ์คะแนน: ปฏิบัติ{STROKE_EXERCISE_META.poseName.split(' (')[0]}ครบถ้วนจะได้รับสูงสุด{' '}
            {POINTS_PER_EXERCISE_ROUND} คะแนน/รอบ (ชุดละ {totalRounds} รอบ = {maxSessionPoints}{' '}
            คะแนน) ปุ่มประเมินใบหน้าหลังการฝึกจะแสดงเมื่อสะสมครบ 100 คะแนนเท่านั้น
          </p>
        </div>
      </main>

      {/* Primary Actions */}
      <footer className="flex flex-col gap-gutter-xs">
        {isComplete ? (
          <button
            type="button"
            onClick={onGoPostScan}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-success text-on-success font-label text-label-lg hover:opacity-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              face
            </span>
            <span>ประเมินความสมมาตรใบหน้าหลังฝึก</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartNextRound}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              replay
            </span>
            <span>ฝึกท่าแก้แขนขัดรอบถัดไป</span>
          </button>
        )}

        <button
          type="button"
          onClick={onGoHome}
          className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md py-gutter-xs rounded-lg text-light-on-surface-variant hover:text-light-primary font-label text-label-sm cursor-pointer"
        >
          <span>กลับหน้าหลัก</span>
        </button>
      </footer>
    </div>
  );
}
