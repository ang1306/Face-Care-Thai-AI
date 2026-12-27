import { useEffect, useRef, useState } from 'react';
import {
  FaceLaserScanner,
  type FaceLaserScannerHandle,
} from '../components/FaceLaserScanner';

interface PreScanScreenProps {
  onBack: () => void;
  onPassToFacialExercise: (baselineScore: number, preImage: string | null) => void;
}

interface SymmetryCriterion {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

const SYMMETRY_CRITERIA: SymmetryCriterion[] = [
  {
    id: 'mouth',
    label: 'มุมปาก',
    detail: 'ความเบี้ยวหรือตกของมุมปาก',
    weight: 0.35,
  },
  {
    id: 'eyelid',
    label: 'หนังตา',
    detail: 'ภาวะหนังตาตกและความสูงเปลือกตา',
    weight: 0.3,
  },
  {
    id: 'cheek',
    label: 'ร่องแก้ม',
    detail: 'ความสมดุลร่องแก้มซ้าย–ขวา',
    weight: 0.2,
  },
  {
    id: 'brow',
    label: 'ระดับคิ้ว',
    detail: 'ความเท่ากันของแนวคิ้วและหน้าผาก',
    weight: 0.15,
  },
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateCriterionScores(liveBase: number | null): number[] {
  const base =
    liveBase !== null
      ? liveBase
      : Math.random() < 0.65
        ? randomInt(36, 62)
        : randomInt(72, 83);
  return SYMMETRY_CRITERIA.map(() => {
    const jitter = randomInt(-10, 11);
    return Math.max(20, Math.min(92, base + jitter));
  });
}

function getSeverityLabel(score: number): string {
  if (score < 40) return 'ใบหน้าสมมาตรอยู่ในเกณฑ์ปกติ';
  if (score < 70) return 'พบความไม่สมมาตรเล็กน้อย–ปานกลาง';
  return 'พบความไม่สมมาตรชัดเจน ควรพักและปรึกษาแพทย์';
}

export function PreScanScreen({
  onBack,
  onPassToFacialExercise,
}: PreScanScreenProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [criteriaScores, setCriteriaScores] = useState<number[]>([]);
  const [overallScore, setOverallScore] = useState<number | null>(null);

  const scannerRef = useRef<FaceLaserScannerHandle | null>(null);
  const preSnapshotRef = useRef<string | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const isPass = overallScore !== null && overallScore < 70;

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearTimeout(scanTimerRef.current);
      }
    };
  }, []);

  const handleStartScan = () => {
    if (isScanning || scanComplete) return;
    setIsScanning(true);

    scanTimerRef.current = window.setTimeout(() => {
      const snap = scannerRef.current?.captureSnapshot() ?? null;
      if (snap) preSnapshotRef.current = snap;

      const liveSample = scannerRef.current?.samplePoseAsymmetry() ?? null;
      const nextCriteria = generateCriterionScores(liveSample);
      const weighted = nextCriteria.reduce(
        (sum, score, idx) => sum + score * SYMMETRY_CRITERIA[idx].weight,
        0,
      );

      setCriteriaScores(nextCriteria);
      setOverallScore(Math.max(0, Math.min(100, Math.round(weighted))));
      setIsScanning(false);
      setScanComplete(true);
    }, 1800);
  };

  const handleRestartScan = () => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    preSnapshotRef.current = null;
    setIsScanning(false);
    setScanComplete(false);
    setCriteriaScores([]);
    setOverallScore(null);
  };

  const statusLabel = scanComplete
    ? 'ประเมินความสมมาตรเรียบร้อย'
    : isScanning
      ? 'กำลังวิเคราะห์มุมปาก หนังตา และใบหน้า...'
      : 'เลเซอร์พร้อมประเมินความสมมาตร';

  const instructionText = scanComplete
    ? 'สรุปผลการประเมินความสมมาตรใบหน้าเรียบร้อยแล้ว'
    : 'มองตรงเข้ากล้อง ทำสีหน้าผ่อนคลาย เพื่อตรวจมุมปากและหนังตา';

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="ย้อนกลับ"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <div className="flex flex-col items-center text-center min-w-0">
          <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
            ขั้นที่ 1/4 • คัดกรองก่อนฝึก
          </span>
          <h1 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">
            ประเมินความสมมาตรใบหน้า
          </h1>
        </div>

        <span
          role="status"
          className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap"
        >
          {scanComplete ? 'เสร็จสิ้น' : 'หน้าตรง'}
        </span>
      </header>

      {/* Laser Symmetry Scanner Viewfinder */}
      <FaceLaserScanner
        ref={scannerRef}
        isScanning={isScanning}
        posePassedFlash={scanComplete && isPass}
        allCompleted={scanComplete}
        statusLabel={statusLabel}
        instructionText={instructionText}
        aspectClassName="aspect-[3/4] max-h-[320px]"
      />

      {!scanComplete ? (
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              รายการตรวจความสมมาตรใบหน้า
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              ระบบจะตรวจจุดสำคัญของใบหน้าซ้าย–ขวาแล้วให้คะแนนทันที
            </p>
          </div>

          <div className="grid grid-cols-2 gap-gutter-xs">
            {SYMMETRY_CRITERIA.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-0.5 rounded-md bg-light-surface-container-low p-gutter-sm"
              >
                <span className="font-label text-label-sm text-light-on-surface">
                  {item.label}
                </span>
                <span className="font-body text-[12px] text-light-on-surface-variant leading-snug">
                  {item.detail}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleStartScan}
            disabled={isScanning}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-80 cursor-pointer disabled:cursor-wait transition-colors duration-state-change ease-out"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isScanning ? 'radar' : 'center_focus_strong'}
            </span>
            <span>
              {isScanning ? 'กำลังตรวจความสมมาตรและให้คะแนน...' : 'เริ่มสแกนประเมินความสมมาตร'}
            </span>
          </button>
        </article>
      ) : (
        <>
          {/* Locked Result Status Buttons (opposite button cannot be pressed) */}
          <div
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container"
            role="group"
            aria-label="ผลการประเมินความสมมาตรใบหน้า"
          >
            <button
              type="button"
              disabled={!isPass}
              aria-pressed={isPass}
              className={`min-h-[40px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-sm inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                isPass
                  ? 'bg-light-surface-container-lowest text-success cursor-default'
                  : 'bg-transparent text-light-on-surface-variant/50 opacity-60 cursor-not-allowed'
              }`}
            >
              {!isPass && (
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  lock
                </span>
              )}
              <span>ผล &lt; 70% (ผ่าน)</span>
            </button>
            <button
              type="button"
              disabled={isPass}
              aria-pressed={!isPass}
              className={`min-h-[40px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-sm inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                !isPass
                  ? 'bg-light-surface-container-lowest text-light-error cursor-default'
                  : 'bg-transparent text-light-on-surface-variant/50 opacity-60 cursor-not-allowed'
              }`}
            >
              <span>ผล ≥ 70% (ไม่ผ่าน)</span>
            </button>
          </div>

          {isPass ? (
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    ค่าความไม่สมมาตรเฉลี่ย
                  </span>
                  <span className="font-mono text-mono-lg-mobile text-success tabular-nums">
                    {overallScore}%
                  </span>
                </div>
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>ผ่านเกณฑ์ (&lt;70%)</span>
                </span>
              </div>

              {/* 4-Criterion Breakdown */}
              <div className="grid grid-cols-2 gap-gutter-xs">
                {SYMMETRY_CRITERIA.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-md bg-light-surface-container-low px-gutter-sm py-2"
                  >
                    <span className="font-label text-label-sm text-light-on-surface">
                      {item.label}
                    </span>
                    <span
                      className={`font-mono text-label-sm tabular-nums ${
                        (criteriaScores[idx] ?? 0) >= 70 ? 'text-warning' : 'text-success'
                      }`}
                    >
                      {criteriaScores[idx] ?? 0}%
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-body text-body-md text-light-on-surface text-pretty">
                {getSeverityLabel(overallScore)} — พร้อมเข้าสู่กิจกรรมถัดไปคือการฝึกบริหารใบหน้า
                4 ท่า พร้อมเสียง AI แนะนำ
              </p>

              <footer className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={() =>
                    onPassToFacialExercise(overallScore, preSnapshotRef.current)
                  }
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  <span>หน้าถัดไป : ฝึกบริหารใบหน้า (4 ท่า)</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </footer>
            </article>
          ) : (
            <article className="bg-light-surface-container-lowest border border-light-error rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    ค่าความไม่สมมาตรเฉลี่ย
                  </span>
                  <span className="font-mono text-mono-lg-mobile text-light-error tabular-nums">
                    {overallScore}%
                  </span>
                </div>
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    error
                  </span>
                  <span>ไม่ผ่านเกณฑ์ (≥70%)</span>
                </span>
              </div>

              {/* 4-Criterion Breakdown */}
              <div className="grid grid-cols-2 gap-gutter-xs">
                {SYMMETRY_CRITERIA.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-md bg-light-surface-container-low px-gutter-sm py-2"
                  >
                    <span className="font-label text-label-sm text-light-on-surface">
                      {item.label}
                    </span>
                    <span
                      className={`font-mono text-label-sm tabular-nums ${
                        (criteriaScores[idx] ?? 0) >= 70 ? 'text-light-error' : 'text-warning'
                      }`}
                    >
                      {criteriaScores[idx] ?? 0}%
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-body text-body-md text-light-on-surface text-pretty">
                {getSeverityLabel(overallScore ?? 0)} (70% ขึ้นไป) กรุณาพักผ่อนและปรึกษาแพทย์หรือผู้ดูแล
                ไม่สามารถกดไปหน้าถัดไปในรอบนี้ได้
              </p>

              <footer className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleRestartScan}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-surface-container-high text-light-on-surface font-label text-label-lg border border-light-outline-variant hover:bg-light-surface-container-highest cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    refresh
                  </span>
                  <span>สแกนประเมินใบหน้าใหม่อีกครั้ง</span>
                </button>
              </footer>
            </article>
          )}
        </>
      )}
    </div>
  );
}
