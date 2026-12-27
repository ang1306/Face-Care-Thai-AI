import { useState } from 'react';
import { BeforeAfterComparison } from '../components/ScanSnapshotCard';
import { SafeImage } from '../components/SafeImage';
import {
  ASSETS,
  FACIAL_EXERCISES,
  SPEECH_EXERCISES,
  STROKE_EXERCISE_META,
  formatThaiDateFromIso,
  getShortThaiName,
} from '../data/constants';
import {
  downloadOfficialReportCsv,
  downloadOfficialReportHtml,
  getOfficialDocCode,
  getResolvedPatient,
} from '../utils/exportOfficialReport';
import type {
  ExerciseHistoryItem,
  PatientProfile,
  ReminderSchedule,
} from '../types';

interface HomeScreenProps {
  profile: PatientProfile;
  currentRound: number;
  cumulativeScore: number;
  notificationsEnabled: boolean;
  nextReminder: ReminderSchedule;
  history: ExerciseHistoryItem[];
  onOpenNotifications: () => void;
  onOpenGuidance: () => void;
  onOpenSettings: () => void;
  onStartExercise: () => void;
  onStartPostAssessment: () => void;
}

export function HomeScreen({
  profile,
  currentRound,
  cumulativeScore,
  notificationsEnabled,
  nextReminder,
  history,
  onOpenNotifications,
  onOpenGuidance,
  onOpenSettings,
  onStartExercise,
  onStartPostAssessment,
}: HomeScreenProps) {
  const shortName = getShortThaiName(profile.fullName);
  const clampedScore = Math.min(100, Math.max(0, Number(cumulativeScore.toFixed(1))));
  const remaining = Math.max(0, Number((100 - clampedScore).toFixed(1)));
  const isReadyForPostScan = clampedScore >= 100;
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<ExerciseHistoryItem | null>(
    null,
  );
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const closeHistoryModal = () => {
    setSelectedHistoryItem(null);
    setExportNotice(null);
  };

  const handleExportHtml = (item: ExerciseHistoryItem) => {
    const filename = downloadOfficialReportHtml(item, profile);
    setExportNotice(`ดาวน์โหลดรายงานทางการแล้ว (${filename}) สามารถเปิดเพื่อพิมพ์หรือบันทึกเป็น PDF ได้`);
  };

  const handleExportCsv = (item: ExerciseHistoryItem) => {
    const filename = downloadOfficialReportCsv(item, profile);
    setExportNotice(`ส่งออกไฟล์ตารางข้อมูลแล้ว (${filename}) รองรับ Microsoft Excel`);
  };

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
      {/* Top App Header with Brand & Settings */}
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <SafeImage
            src={ASSETS.logo}
            alt="โลโก้ Face Care Thai AI"
            className="w-11 h-11 rounded-lg object-cover border border-light-outline-variant shrink-0"
            fallbackIcon="self_improvement"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-lg text-light-on-surface leading-tight whitespace-nowrap">
              Face Care <span className="text-on-success-container">Thai AI</span>
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant truncate">
              สวัสดีครับ {shortName} • ผู้ดูแล: {profile.caregiverName || 'คุณสมศรี'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="การตั้งค่า"
          className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-sm cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
            settings
          </span>
          <span>การตั้งค่า</span>
        </button>
      </header>

      <main className="flex-1 flex flex-col gap-gutter-md">
        {/* 1. Start Exercise Hero Card */}
        <section
          aria-labelledby="start-exercise-title"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <h1 id="start-exercise-title" className="font-title text-title-lg text-light-on-surface">
                ฝึกกายภาพบำบัดวันนี้
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                สะสมคะแนนครบ 100 คะแนน เพื่อประเมินใบหน้าอีกครั้ง
              </p>
            </div>
            <span
              role="status"
              className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-primary/10 text-light-primary font-mono text-label-sm tabular-nums shrink-0 whitespace-nowrap"
            >
              {clampedScore} / 100
            </span>
          </div>

          {/* Progress Bar */}
          <div className="flex flex-col gap-gutter-xs">
            <div
              className="w-full h-3 rounded-full bg-light-surface-container-high overflow-hidden"
              role="progressbar"
              aria-valuenow={Math.round(clampedScore)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="ความคืบหน้าคะแนนสะสมรอบปัจจุบัน"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isReadyForPostScan ? 'bg-success' : 'bg-light-primary'
                }`}
                style={{ width: `${clampedScore}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-label text-label-sm text-light-on-surface-variant">
              <span>
                {isReadyForPostScan
                  ? `รอบที่ ${currentRound} สะสมครบแล้ว`
                  : `รอบที่ ${currentRound} กำลังสะสมคะแนน`}
              </span>
              <span className="font-mono tabular-nums">
                {isReadyForPostScan ? 'พร้อมประเมินใบหน้า' : `เหลืออีก ${remaining} คะแนน`}
              </span>
            </div>
          </div>

          {notificationsEnabled && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className="flex items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low px-gutter-sm py-gutter-xs text-left hover:bg-light-surface-container cursor-pointer transition-colors duration-state-change ease-out"
            >
              <div className="flex items-center gap-gutter-xs min-w-0">
                <span
                  className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  event
                </span>
                <span className="font-label text-label-sm text-light-on-surface truncate">
                  นัดฝึกรอบถัดไป: {formatThaiDateFromIso(nextReminder.date)} • {nextReminder.time} น.
                </span>
              </div>
              <span className="font-label text-label-sm text-light-primary shrink-0">
                แก้ไข
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={isReadyForPostScan ? onStartPostAssessment : onStartExercise}
            className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-out cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {isReadyForPostScan ? 'face' : 'play_circle'}
            </span>
            <span>{isReadyForPostScan ? 'ประเมินใบหน้าหลังฝึก' : 'เริ่มฝึก'}</span>
          </button>
        </section>

        {/* 2. Exercise History */}
        <section aria-labelledby="history-title" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 id="history-title" className="font-title text-title-lg text-light-on-surface">
              ประวัติการฝึก
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              สำเร็จแล้ว {history.length} รอบ
            </span>
          </div>

          {history.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-dashed border-light-outline-variant rounded-lg p-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-[32px] text-light-on-surface-variant/60"
                aria-hidden="true"
              >
                history
              </span>
              <span className="font-title text-title-lg text-light-on-surface">
                ยังไม่มีประวัติการฝึก
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                เมื่อฝึกครบ 100 คะแนนและประเมินใบหน้าหลังฝึก ระบบจะบันทึกผลไว้ที่นี่
              </p>
            </div>
          ) : null}

          {history.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedHistoryItem(item)}
              aria-label={`ดูรายละเอียดและภาพเปรียบเทียบก่อนหลังการฝึกรอบที่ ${item.roundNumber}`}
              className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/60 rounded-lg p-gutter-md flex flex-col gap-gutter-sm cursor-pointer transition-colors duration-state-change ease-out"
            >
              <div className="flex items-start justify-between gap-gutter-sm w-full">
                <div className="flex items-start gap-gutter-sm min-w-0">
                  <span
                    className={`material-symbols-outlined text-[22px] shrink-0 mt-0.5 material-symbols-filled ${
                      item.passed ? 'text-success' : 'text-warning'
                    }`}
                    aria-hidden="true"
                  >
                    {item.passed ? 'check_circle' : 'fitness_center'}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      รอบที่ {item.roundNumber} • ทำสำเร็จครบ {item.totalPoints} คะแนน
                    </h3>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {item.completedDate} • ประเมินความสมมาตรใบหน้าหลังฝึกแล้ว
                    </span>
                  </div>
                </div>
                <span
                  role="status"
                  className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm shrink-0 whitespace-nowrap ${
                    item.passed
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {item.passed ? 'ผ่าน (>ก่อนฝึก)' : 'ไม่ผ่าน (≤ก่อนฝึก)'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm w-full bg-light-surface-container-low rounded-md p-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    คะแนนสะสม
                  </span>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    {item.totalPoints} / 100
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    คะแนนประเมินหลังฝึก
                  </span>
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      item.passed ? 'text-on-success-container' : 'text-warning'
                    }`}
                  >
                    {item.postSymmetryScore}% ({item.deltaPercent >= 0 ? '+' : ''}
                    {item.deltaPercent}%)
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between w-full pt-gutter-xs border-t border-light-outline-variant/50 text-light-primary font-label text-label-sm">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    description
                  </span>
                  <span>แตะเพื่อดูข้อมูลทั้งหมด ภาพเปรียบเทียบ และส่งออกรายงาน</span>
                </span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </div>
            </button>
          ))}
        </section>
      </main>

      {/* Bottom Action Buttons: Notifications & Guidance */}
      <footer className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
        <button
          type="button"
          onClick={onOpenNotifications}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-md py-gutter-sm rounded-lg border bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-lg cursor-pointer transition-colors duration-state-change ease-out whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
            notifications_active
          </span>
          <span>การแจ้งเตือน</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuidance}
          className="inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-md py-gutter-sm rounded-lg border bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low font-label text-label-lg cursor-pointer transition-colors duration-state-change ease-out whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
            support_agent
          </span>
          <span>คำแนะนำ</span>
        </button>
      </footer>

      {/* History Full Training Details & Official Report Export Dialog */}
      {selectedHistoryItem && (() => {
        const patient = getResolvedPatient(selectedHistoryItem, profile);
        const docCode = getOfficialDocCode(selectedHistoryItem);
        const facialList =
          selectedHistoryItem.facialExercisesCompleted &&
          selectedHistoryItem.facialExercisesCompleted.length > 0
            ? selectedHistoryItem.facialExercisesCompleted
            : FACIAL_EXERCISES.map((f) => f.title);
        const speechList =
          selectedHistoryItem.speechExercisesCompleted &&
          selectedHistoryItem.speechExercisesCompleted.length > 0
            ? selectedHistoryItem.speechExercisesCompleted
            : SPEECH_EXERCISES.map((s) => `${s.title} (${s.targetReps} ครั้ง)`);
        const movementTitle =
          selectedHistoryItem.movementExerciseTitle || STROKE_EXERCISE_META.poseName;

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`ข้อมูลการฝึกรอบที่ ${selectedHistoryItem.roundNumber}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-gutter-md"
            onClick={closeHistoryModal}
          >
            <div
              className="w-full max-w-[420px] max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Dialog Header */}
              <div className="flex items-start justify-between gap-gutter-sm sticky top-0 bg-light-surface-container-lowest pb-2 border-b border-light-outline-variant/60 z-10">
                <div className="flex flex-col min-w-0">
                  <span className="font-mono text-[11px] text-light-on-surface-variant">
                    เอกสาร {docCode}
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    รายละเอียดการฝึกรอบที่ {selectedHistoryItem.roundNumber}
                  </h2>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {selectedHistoryItem.completedDate} • ผลต่าง{' '}
                    {selectedHistoryItem.deltaPercent >= 0 ? '+' : ''}
                    {selectedHistoryItem.deltaPercent}%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeHistoryModal}
                  aria-label="ปิดหน้าต่างรายละเอียด"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              {/* 1. Before/After Comparison */}
              <section className="flex flex-col gap-gutter-xs">
                <h3 className="font-label text-label-sm text-light-primary">
                  1. ภาพและผลประเมินความสมมาตรใบหน้า
                </h3>
                <BeforeAfterComparison
                  preImage={selectedHistoryItem.preScanImage}
                  postImage={selectedHistoryItem.postScanImage}
                  preScore={selectedHistoryItem.baselineSymmetryScore}
                  postScore={selectedHistoryItem.postSymmetryScore}
                  passed={selectedHistoryItem.passed}
                />
              </section>

              {/* 2. Patient Snapshot */}
              <section className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-1.5">
                <h3 className="font-label text-label-sm text-light-primary">
                  2. ข้อมูลผู้ป่วย ณ วันที่บันทึก
                </h3>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-body text-[13px]">
                  <dt className="text-light-on-surface-variant">ชื่อ-นามสกุล:</dt>
                  <dd className="text-light-on-surface font-medium">{patient.fullName}</dd>
                  <dt className="text-light-on-surface-variant">เพศ / อายุ:</dt>
                  <dd className="text-light-on-surface">
                    {patient.gender} / {patient.age} ปี
                  </dd>
                  <dt className="text-light-on-surface-variant">กลุ่มโรค:</dt>
                  <dd className="text-light-on-surface">
                    {patient.strokeType} ({patient.yearsSinceStroke} ปี)
                  </dd>
                  <dt className="text-light-on-surface-variant">ผู้ดูแลหลัก:</dt>
                  <dd className="text-light-on-surface">{patient.caregiverName || '-'}</dd>
                  <dt className="text-light-on-surface-variant">การรักษา:</dt>
                  <dd className="text-light-on-surface">
                    {(patient.treatments ?? []).join(', ') || '-'}
                  </dd>
                </dl>
              </section>

              {/* 3. Full 4-Stage Training Summary */}
              <section className="bg-light-surface-container-low rounded-lg p-gutter-sm flex flex-col gap-2">
                <h3 className="font-label text-label-sm text-light-primary">
                  3. ข้อมูลกิจกรรมการฝึกทั้งหมดในรอบนี้
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-2 flex flex-col">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      คะแนนสะสม
                    </span>
                    <span className="font-mono text-title-lg text-light-primary tabular-nums">
                      {selectedHistoryItem.totalPoints} / 100
                    </span>
                  </div>
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-2 flex flex-col">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      ความแม่นยำเฉลี่ย
                    </span>
                    <span className="font-mono text-title-lg text-success tabular-nums">
                      {selectedHistoryItem.averageAccuracy !== undefined
                        ? `${selectedHistoryItem.averageAccuracy}%`
                        : '-'}
                    </span>
                  </div>
                </div>

                <ul className="flex flex-col gap-1.5 font-body text-[13px] text-light-on-surface">
                  <li>
                    <strong>บริหารใบหน้า:</strong> {facialList.join(' • ')}
                  </li>
                  <li>
                    <strong>ฝึกการพูด:</strong> {speechList.join(' • ')}
                    {selectedHistoryItem.speechAvgScore !== null &&
                    selectedHistoryItem.speechAvgScore !== undefined ? (
                      <span className="block text-[12px] text-light-on-surface-variant">
                        คะแนนเฉลี่ยจากไมโครโฟน: {selectedHistoryItem.speechAvgScore}%
                      </span>
                    ) : null}
                  </li>
                  <li>
                    <strong>ฝึกการเคลื่อนไหว:</strong> {movementTitle}
                    {selectedHistoryItem.sessionsCompleted ? (
                      <span className="block text-[12px] text-light-on-surface-variant">
                        รวม {selectedHistoryItem.sessionsCompleted} ชุดฝึก
                        {selectedHistoryItem.completedExerciseRounds
                          ? ` (${selectedHistoryItem.completedExerciseRounds} รอบ)`
                          : ''}
                      </span>
                    ) : null}
                  </li>
                </ul>
              </section>

              {/* 4. Official Export Controls */}
              <section className="flex flex-col gap-2">
                <h3 className="font-label text-label-sm text-light-primary">
                  นำข้อมูลออกเป็นไฟล์ทางการ
                </h3>
                <button
                  type="button"
                  onClick={() => handleExportHtml(selectedHistoryItem)}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[46px] px-gutter-md rounded-lg bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer hover:bg-light-primary-container"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    picture_as_pdf
                  </span>
                  <span>ดาวน์โหลดรายงานทางการ (A4 / พิมพ์เป็น PDF)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportCsv(selectedHistoryItem)}
                  className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md rounded-lg bg-light-surface-container-high text-light-on-surface border border-light-outline-variant font-label text-label-sm cursor-pointer hover:bg-light-surface-container-highest"
                >
                  <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                    table_view
                  </span>
                  <span>ส่งออกตารางข้อมูล (CSV / Excel)</span>
                </button>

                {exportNotice && (
                  <p
                    role="status"
                    className="rounded-md bg-success-container text-on-success-container px-3 py-2 font-body text-[12px]"
                  >
                    {exportNotice}
                  </p>
                )}
              </section>

              <button
                type="button"
                onClick={closeHistoryModal}
                className="w-full min-h-[42px] rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface font-label text-label-sm cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
