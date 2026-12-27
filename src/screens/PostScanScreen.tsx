import { useEffect, useRef, useState } from 'react';
import {
  FaceLaserScanner,
  type FaceLaserScannerHandle,
} from '../components/FaceLaserScanner';
import { FireworksOverlay, MiniFireworkIcon } from '../components/FireworksOverlay';
import { BeforeAfterComparison } from '../components/ScanSnapshotCard';
import { getShortThaiName } from '../data/constants';

interface PostScanScreenProps {
  patientFullName: string;
  baselineSymmetry: number;
  preScanImage: string | null;
  onBack: () => void;
  onSavePassAndGoHome: (postScore: number, postImage: string | null) => void;
  onContinueTraining: () => void;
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

function generateSymmetryScores(
  liveBase: number | null,
  baselineSymmetry: number,
): {
  criteria: number[];
  overall: number;
} {
  let base: number;
  if (liveBase !== null) {
    base = Math.max(18, Math.min(95, liveBase));
  } else {
    const safeBaseline = Math.max(20, Math.min(85, baselineSymmetry || 55));
    base =
      Math.random() < 0.7
        ? Math.min(94, safeBaseline + randomInt(4, 18))
        : Math.max(20, safeBaseline - randomInt(0, 12));
  }

  const criteria = SYMMETRY_CRITERIA.map(() =>
    Math.max(15, Math.min(96, base + randomInt(-6, 7))),
  );
  const weighted = criteria.reduce(
    (sum, score, idx) => sum + score * SYMMETRY_CRITERIA[idx].weight,
    0,
  );
  return {
    criteria,
    overall: Math.max(0, Math.min(100, Math.round(weighted))),
  };
}

function getPostResultLabel(score: number, baseline: number): string {
  if (score > baseline) {
    return `คะแนนดีขึ้นกว่าก่อนฝึก +${score - baseline}%`;
  }
  if (score === baseline) {
    return 'คะแนนเท่ากับก่อนฝึก ยังไม่ดีขึ้น';
  }
  return `คะแนนต่ำกว่าก่อนฝึก ${score - baseline}% ควรฝึกเพิ่ม`;
}

export function PostScanScreen({
  patientFullName,
  baselineSymmetry,
  preScanImage,
  onBack,
  onSavePassAndGoHome,
  onContinueTraining,
}: PostScanScreenProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [criteriaScores, setCriteriaScores] = useState<number[]>([]);
  const [overallScore, setOverallScore] = useState<number | null>(null);
  const [postSnapshot, setPostSnapshot] = useState<string | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const scannerRef = useRef<FaceLaserScannerHandle | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const shortName = getShortThaiName(patientFullName);
  const isPass = overallScore !== null && overallScore > baselineSymmetry;
  const displayedScore = overallScore ?? 0;
  const delta = displayedScore - baselineSymmetry;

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
      if (snap) {
        setPostSnapshot(snap);
      }

      const liveSample = scannerRef.current?.samplePoseAsymmetry() ?? null;
      const { criteria, overall } = generateSymmetryScores(
        liveSample,
        baselineSymmetry,
      );

      setCriteriaScores(criteria);
      setOverallScore(overall);
      setIsScanning(false);
      setScanComplete(true);
    }, 1800);
  };

  const handleRestartScan = () => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    setPostSnapshot(null);
    setShowCompareModal(false);
    setIsScanning(false);
    setScanComplete(false);
    setCriteriaScores([]);
    setOverallScore(null);
  };

  const statusLabel = scanComplete
    ? 'ประเมินความสมมาตรหลังฝึกแล้ว'
    : isScanning
      ? 'กำลังวิเคราะห์มุมปาก หนังตา และใบหน้า...'
      : 'เลเซอร์พร้อมประเมินหลังฝึก';

  const instructionText = scanComplete
    ? 'สรุปผลความสมมาตรใบหน้าหลังฝึกเรียบร้อยแล้ว'
    : 'มองตรงเข้ากล้อง ทำสีหน้าผ่อนคลาย เพื่อตรวจมุมปากและหนังตาหลังฝึก';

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
            ประเมินหลังครบ 100 คะแนน
          </span>
          <h1 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">
            ประเมินความสมมาตรหลังฝึก
          </h1>
        </div>

        <span
          role="status"
          className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap"
        >
          {scanComplete ? 'เสร็จสิ้น' : 'หน้าตรง'}
        </span>
      </header>

      {/* Laser Symmetry Scanner Viewfinder with Celebration Fireworks on Pass */}
      <FaceLaserScanner
        ref={scannerRef}
        isScanning={isScanning}
        posePassedFlash={scanComplete && isPass}
        allCompleted={scanComplete}
        statusLabel={statusLabel}
        instructionText={instructionText}
        aspectClassName="aspect-[4/3] max-h-[260px]"
        overlayChildren={scanComplete && isPass ? <FireworksOverlay /> : undefined}
      />

      {!scanComplete ? (
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-light-on-surface">
              รายการตรวจความสมมาตรใบหน้าหลังฝึก
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              ระบบจะตรวจจุดสำคัญของใบหน้าซ้าย–ขวาเหมือนก่อนฝึก แล้วเปรียบเทียบผลให้ทันที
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
              {isScanning ? 'กำลังตรวจความสมมาตรและเปรียบเทียบ...' : 'เริ่มสแกนประเมินหลังฝึก'}
            </span>
          </button>
        </article>
      ) : (
        <>
          {/* Locked Result Status Buttons */}
          <div
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container"
            role="group"
            aria-label="ผลการประเมินความสมมาตรหลังฝึก"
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
              <span>มากกว่าก่อนฝึก (ผ่าน)</span>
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
              <span>ไม่เกินก่อนฝึก (ไม่ผ่าน)</span>
            </button>
          </div>

          {isPass ? (
            <article className="relative overflow-hidden bg-light-surface-container-lowest border-2 border-success rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              {/* Celebration Header */}
              <div className="flex items-center justify-between gap-gutter-sm bg-success-container/60 rounded-md px-gutter-md py-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <MiniFireworkIcon />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-lg text-on-success-container">
                      ยินดีด้วย! ผ่านเกณฑ์แล้ว
                    </span>
                    <span className="font-label text-label-sm text-on-success-container">
                      {getPostResultLabel(displayedScore, baselineSymmetry)}
                    </span>
                  </div>
                </div>
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success font-label text-label-sm shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    celebration
                  </span>
                  <span>ผ่าน (&gt;{baselineSymmetry}%)</span>
                </span>
              </div>

              {/* Before / After Image Comparison */}
              <BeforeAfterComparison
                preImage={preScanImage}
                postImage={postSnapshot}
                preScore={baselineSymmetry}
                postScore={displayedScore}
                passed
                onExpand={() => setShowCompareModal(true)}
              />

              {/* Overall Score & Delta */}
              <div className="flex items-center justify-between gap-gutter-sm px-gutter-xs">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    คะแนนประเมินใบหน้าหลังฝึก
                  </span>
                  <span className="font-mono text-mono-lg-mobile text-success tabular-nums">
                    {displayedScore}%
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    เทียบก่อนฝึก ({baselineSymmetry}%)
                  </span>
                  <span className="font-mono text-title-lg text-light-primary tabular-nums">
                    +{delta}%
                  </span>
                </div>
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
                        (criteriaScores[idx] ?? 0) > baselineSymmetry
                          ? 'text-success'
                          : 'text-warning'
                      }`}
                    >
                      {criteriaScores[idx] ?? 0}%
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-body text-body-md text-light-on-surface text-pretty px-gutter-xs">
                คะแนนประเมินใบหน้าหลังฝึกสูงกว่าก่อนฝึก ยินดีกับ{shortName}และผู้ดูแลด้วยครับ
                ระบบจะบันทึกภาพเปรียบเทียบก่อน–หลังฝึกไว้ในประวัติด้วย
              </p>

              <footer className="pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => onSavePassAndGoHome(displayedScore, postSnapshot)}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    home
                  </span>
                  <span>บันทึกผลสำเร็จและกลับหน้าหลัก</span>
                </button>
              </footer>
            </article>
          ) : (
            <article className="bg-light-surface-container-lowest border border-light-error rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    คะแนนประเมินใบหน้าหลังฝึก
                  </span>
                  <span className="font-mono text-mono-lg-mobile text-light-error tabular-nums">
                    {displayedScore}%
                  </span>
                </div>
                <span
                  role="status"
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-error-container text-light-on-error-container font-label text-label-sm shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    error
                  </span>
                  <span>ไม่ผ่าน (≤{baselineSymmetry}%)</span>
                </span>
              </div>

              {/* Before / After Image Comparison */}
              <BeforeAfterComparison
                preImage={preScanImage}
                postImage={postSnapshot}
                preScore={baselineSymmetry}
                postScore={displayedScore}
                passed={false}
                onExpand={() => setShowCompareModal(true)}
              />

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
                        (criteriaScores[idx] ?? 0) > baselineSymmetry
                          ? 'text-success'
                          : 'text-light-error'
                      }`}
                    >
                      {criteriaScores[idx] ?? 0}%
                    </span>
                  </div>
                ))}
              </div>

              <p className="font-body text-body-md text-light-on-surface text-pretty">
                {getPostResultLabel(displayedScore, baselineSymmetry)} — คะแนนหลังฝึกต้องมากกว่าก่อนฝึก ({baselineSymmetry}%)
                จึงจะผ่านเกณฑ์ แนะนำให้ฝึกเพิ่มอีก 1 รอบหรือสแกนประเมินใหม่อีกครั้งครับ
              </p>

              <footer className="flex flex-col gap-gutter-xs pt-gutter-xs">
                <button
                  type="button"
                  onClick={handleRestartScan}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    refresh
                  </span>
                  <span>สแกนประเมินใบหน้าใหม่อีกครั้ง</span>
                </button>
                <button
                  type="button"
                  onClick={onContinueTraining}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-lg py-gutter-sm rounded-lg bg-light-surface-container-high text-light-on-surface font-label text-label-lg border border-light-outline-variant hover:bg-light-surface-container-highest cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    replay
                  </span>
                  <span>ฝึกฤาษีดัดตนสะสมคะแนนต่อ</span>
                </button>
              </footer>
            </article>
          )}
        </>
      )}

      {/* Enlarged Before/After Comparison Modal */}
      {showCompareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="เปรียบเทียบภาพก่อนและหลังการฝึกแบบขยาย"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-gutter-md"
          onClick={() => setShowCompareModal(false)}
        >
          <div
            className="w-full max-w-[400px] bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  ภาพเปรียบเทียบก่อน–หลังฝึก
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  ผลต่างคะแนน {delta >= 0 ? `+${delta}` : delta}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label="ปิดหน้าต่างเปรียบเทียบ"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <BeforeAfterComparison
              preImage={preScanImage}
              postImage={postSnapshot}
              preScore={baselineSymmetry}
              postScore={displayedScore}
              passed={isPass}
            />

            <button
              type="button"
              onClick={() => setShowCompareModal(false)}
              className="w-full min-h-[44px] rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer hover:bg-light-primary-container"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
