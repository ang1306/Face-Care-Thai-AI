import {
  FACIAL_EXERCISES,
  SPEECH_EXERCISES,
  STROKE_EXERCISE_META,
} from '../data/constants';
import type { ExerciseHistoryItem, PatientProfile } from '../types';

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

function sanitizeImageSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  if (src.startsWith('data:image/jpeg;base64,') || src.startsWith('data:image/png;base64,')) {
    return src;
  }
  return null;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 500);
}

export function getOfficialDocCode(item: ExerciseHistoryItem): string {
  const datePart = item.recordedAtIso
    ? item.recordedAtIso.slice(0, 10).replace(/-/g, '')
    : '20261227';
  return `FCTAI-${datePart}-R${String(item.roundNumber).padStart(2, '0')}`;
}

export function getResolvedPatient(
  item: ExerciseHistoryItem,
  fallbackProfile: PatientProfile,
) {
  return item.patientSnapshot ?? {
    fullName: fallbackProfile.fullName,
    gender: fallbackProfile.gender,
    age: fallbackProfile.age,
    strokeType: fallbackProfile.strokeType,
    yearsSinceStroke: fallbackProfile.yearsSinceStroke,
    caregiverName: fallbackProfile.caregiverName,
    treatments: fallbackProfile.treatments,
    treatmentNote: fallbackProfile.treatmentNote,
  };
}

export function downloadOfficialReportHtml(
  item: ExerciseHistoryItem,
  fallbackProfile: PatientProfile,
): string {
  const patient = getResolvedPatient(item, fallbackProfile);
  const docCode = getOfficialDocCode(item);
  const facialList =
    item.facialExercisesCompleted && item.facialExercisesCompleted.length > 0
      ? item.facialExercisesCompleted
      : FACIAL_EXERCISES.map((f) => f.title);
  const speechList =
    item.speechExercisesCompleted && item.speechExercisesCompleted.length > 0
      ? item.speechExercisesCompleted
      : SPEECH_EXERCISES.map((s) => `${s.title} (${s.targetReps} ครั้ง)`);
  const movementTitle = item.movementExerciseTitle || STROKE_EXERCISE_META.poseName;
  const recordedTime = item.recordedAtIso
    ? new Date(item.recordedAtIso).toLocaleString('th-TH', {
        dateStyle: 'long',
        timeStyle: 'short',
      })
    : item.completedDate;
  const printedAt = new Date().toLocaleString('th-TH', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
  const preImg = sanitizeImageSrc(item.preScanImage);
  const postImg = sanitizeImageSrc(item.postScanImage);
  const statusText = item.passed
    ? 'ผ่านเกณฑ์ (คะแนนหลังฝึกสูงกว่าก่อนฝึก)'
    : 'ไม่ผ่านเกณฑ์ (คะแนนหลังฝึกไม่สูงกว่าก่อนฝึก)';
  const statusColor = item.passed ? '#0D7A53' : '#9A6700';
  const statusBg = item.passed ? '#E6F5EE' : '#FEF6E4';
  const deltaText = `${item.deltaPercent >= 0 ? '+' : ''}${item.deltaPercent}%`;

  const html = `<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <title>รายงานผลการฝึกฟื้นฟูผู้ป่วย - ${escapeHtml(docCode)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Sarabun', 'Noto Sans Thai', 'TH Sarabun New', system-ui, sans-serif;
      color: #162127;
      background: #f4f7f8;
      margin: 0;
      padding: 20px;
      line-height: 1.55;
      font-size: 14px;
    }
    .sheet {
      max-width: 794px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cfdbe0;
      padding: 32px 36px;
    }
    .print-bar {
      max-width: 794px;
      margin: 0 auto 12px;
      text-align: right;
    }
    .print-btn {
      background: #005A71;
      color: #ffffff;
      border: none;
      padding: 9px 16px;
      border-radius: 6px;
      font-size: 14px;
      cursor: pointer;
    }
    .header {
      border-bottom: 2px solid #005A71;
      padding-bottom: 14px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .brand {
      font-size: 20px;
      font-weight: 700;
      color: #005A71;
      margin: 0 0 4px;
    }
    .subtitle {
      font-size: 13px;
      color: #4f636e;
      margin: 0;
    }
    .doc-meta {
      text-align: right;
      font-size: 12px;
      color: #364953;
    }
    h2 {
      font-size: 15px;
      color: #005A71;
      border-left: 4px solid #005A71;
      padding-left: 10px;
      margin: 20px 0 10px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }
    th, td {
      border: 1px solid #cfdbe0;
      padding: 8px 10px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #eef5f7;
      font-weight: 600;
      width: 30%;
      color: #213742;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 13px;
      color: ${statusColor};
      background: ${statusBg};
      border: 1px solid ${statusColor};
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin: 12px 0;
    }
    .kpi {
      border: 1px solid #cfdbe0;
      border-radius: 6px;
      padding: 10px 12px;
      background: #f9fbfc;
      text-align: center;
    }
    .kpi-label { font-size: 12px; color: #546974; }
    .kpi-val { font-size: 20px; font-weight: 700; color: #005A71; margin-top: 2px; }
    .photo-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-top: 12px;
    }
    .photo-box {
      border: 1px solid #cfdbe0;
      border-radius: 6px;
      padding: 10px;
      text-align: center;
      background: #f9fbfc;
    }
    .photo-box img {
      width: 100%;
      max-height: 220px;
      object-fit: cover;
      border-radius: 4px;
      display: block;
      margin-bottom: 6px;
    }
    .photo-empty {
      height: 150px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #e9f0f3;
      color: #5b707c;
      font-size: 12px;
      border-radius: 4px;
      margin-bottom: 6px;
    }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-top: 34px;
      font-size: 13px;
      text-align: center;
    }
    .sig-line {
      border-bottom: 1px dotted #465b66;
      height: 36px;
      margin-bottom: 6px;
    }
    .footer-note {
      margin-top: 24px;
      padding-top: 10px;
      border-top: 1px solid #d9e3e7;
      font-size: 11.5px;
      color: #5d707a;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; padding: 0; max-width: none; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">พิมพ์ / บันทึกเป็น PDF</button>
  </div>
  <div class="sheet">
    <header class="header">
      <div>
        <h1 class="brand">รายงานสรุปผลการฝึกฟื้นฟูผู้ป่วยโรคหลอดเลือดสมอง</h1>
        <p class="subtitle">Face Care Thai AI • ระบบคัดกรองความสมมาตรใบหน้าและติดตามการฟื้นฟู</p>
      </div>
      <div class="doc-meta">
        <div><strong>เลขที่เอกสาร:</strong> ${escapeHtml(docCode)}</div>
        <div><strong>รอบการประเมิน:</strong> รอบที่ ${escapeHtml(item.roundNumber)}</div>
        <div><strong>วันที่บันทึก:</strong> ${escapeHtml(recordedTime)}</div>
      </div>
    </header>

    <h2>1. ข้อมูลผู้ป่วย</h2>
    <table>
      <tr><th>ชื่อ-นามสกุลผู้ป่วย</th><td>${escapeHtml(patient.fullName)}</td></tr>
      <tr><th>เพศ / อายุ</th><td>${escapeHtml(patient.gender)} / ${escapeHtml(patient.age)} ปี</td></tr>
      <tr><th>ประเภทภาวะโรคหลอดเลือดสมอง</th><td>${escapeHtml(patient.strokeType)} (เป็นมา ${escapeHtml(patient.yearsSinceStroke)} ปี)</td></tr>
      <tr><th>ผู้ดูแลหลัก</th><td>${escapeHtml(patient.caregiverName || '-')}</td></tr>
      <tr><th>แนวทางการรักษาปัจจุบัน</th><td>${escapeHtml((patient.treatments ?? []).join(', ') || '-')}${patient.treatmentNote ? `<br /><small>หมายเหตุ: ${escapeHtml(patient.treatmentNote)}</small>` : ''}</td></tr>
    </table>

    <h2>2. สรุปผลการประเมินความสมมาตรใบหน้า (ก่อน – หลังการฝึก)</h2>
    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">ก่อนการฝึก (Baseline)</div>
        <div class="kpi-val">${escapeHtml(item.baselineSymmetryScore)}%</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">หลังการฝึก (Post-Training)</div>
        <div class="kpi-val">${escapeHtml(item.postSymmetryScore)}%</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">ผลต่างพัฒนาการ</div>
        <div class="kpi-val" style="color:${statusColor}">${escapeHtml(deltaText)}</div>
      </div>
    </div>
    <p><strong>สรุปผลการประเมิน:</strong> <span class="badge">${escapeHtml(statusText)}</span></p>
    <p style="font-size:12.5px;color:#4f636e;">เกณฑ์การผ่าน: คะแนนความสมมาตรใบหน้าหลังการฝึกต้องมากกว่าก่อนการฝึก (ประเมินจากความสมมาตรมุมปาก หนังตา ร่องแก้ม และระดับคิ้ว)</p>

    <div class="photo-grid">
      <div class="photo-box">
        ${preImg ? `<img src="${preImg}" alt="ภาพใบหน้าก่อนการฝึก" />` : `<div class="photo-empty">ไม่มีภาพบันทึกไว้</div>`}
        <div><strong>ก่อนการฝึก</strong> • ${escapeHtml(item.baselineSymmetryScore)}%</div>
      </div>
      <div class="photo-box">
        ${postImg ? `<img src="${postImg}" alt="ภาพใบหน้าหลังการฝึก" />` : `<div class="photo-empty">ไม่มีภาพบันทึกไว้</div>`}
        <div><strong>หลังการฝึก</strong> • ${escapeHtml(item.postSymmetryScore)}%</div>
      </div>
    </div>

    <h2>3. รายละเอียดกิจกรรมการฝึกครบทุกขั้นตอน</h2>
    <table>
      <tr><th>คะแนนสะสมประจำรอบ</th><td>${escapeHtml(item.totalPoints)} / 100 คะแนน (ครบเกณฑ์ประเมินหลังฝึก)</td></tr>
      <tr><th>จำนวนชุดฝึก / รอบการเคลื่อนไหว</th><td>${escapeHtml(item.sessionsCompleted ? `${item.sessionsCompleted} ชุดฝึก` : 'บันทึกครบตามเกณฑ์ 100 คะแนน')}${item.completedExerciseRounds ? ` (รวม ${escapeHtml(item.completedExerciseRounds)} รอบ)` : ''}</td></tr>
      <tr><th>ความแม่นยำการฝึกเคลื่อนไหวเฉลี่ย</th><td>${item.averageAccuracy !== undefined ? `${escapeHtml(item.averageAccuracy)}%` : '-'}</td></tr>
      <tr><th>ขั้นที่ 2: กิจกรรมฝึกบริหารใบหน้า</th><td>${escapeHtml(facialList.join(' • '))}</td></tr>
      <tr><th>ขั้นที่ 3: กิจกรรมฝึกการพูด</th><td>${escapeHtml(speechList.join(' • '))}${item.speechAvgScore !== null && item.speechAvgScore !== undefined ? `<br /><small>คะแนนเฉลี่ยจากไมโครโฟน: ${escapeHtml(item.speechAvgScore)}%</small>` : ''}</td></tr>
      <tr><th>ขั้นที่ 4: กิจกรรมฝึกการเคลื่อนไหว</th><td>${escapeHtml(movementTitle)}<br /><small>อ้างอิง: ${escapeHtml(STROKE_EXERCISE_META.seriesTitle)} (กรมการแพทย์แผนไทยและการแพทย์ทางเลือก)</small></td></tr>
    </table>

    <div class="signatures">
      <div>
        <div class="sig-line"></div>
        <div>ลงชื่อผู้ป่วย / ผู้ดูแล</div>
        <div>(${escapeHtml(patient.caregiverName || patient.fullName)})</div>
      </div>
      <div>
        <div class="sig-line"></div>
        <div>ลงชื่อแพทย์ / นักกายภาพบำบัดผู้ตรวจสอบ</div>
        <div>(..................................................)</div>
      </div>
    </div>

    <div class="footer-note">
      <strong>หมายเหตุทางการแพทย์:</strong> เอกสารฉบับนี้สร้างจากระบบ Face Care Thai AI เพื่อใช้เป็นข้อมูลประกอบการติดตามการฟื้นฟูเบื้องต้นเท่านั้น ไม่ใช่การวินิจฉัยโรคแทนแพทย์ • วันที่ออกเอกสาร: ${escapeHtml(printedAt)}
    </div>
  </div>
</body>
</html>`;

  const filename = `FaceCare-Report-Round-${item.roundNumber}.html`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, filename);
  return filename;
}

export function downloadOfficialReportCsv(
  item: ExerciseHistoryItem,
  fallbackProfile: PatientProfile,
): string {
  const patient = getResolvedPatient(item, fallbackProfile);
  const docCode = getOfficialDocCode(item);
  const facialList =
    item.facialExercisesCompleted && item.facialExercisesCompleted.length > 0
      ? item.facialExercisesCompleted.join(' / ')
      : FACIAL_EXERCISES.map((f) => f.title).join(' / ');
  const speechList =
    item.speechExercisesCompleted && item.speechExercisesCompleted.length > 0
      ? item.speechExercisesCompleted.join(' / ')
      : SPEECH_EXERCISES.map((s) => `${s.title} (${s.targetReps} ครั้ง)`).join(' / ');

  const rows: Array<[string, string | number]> = [
    ['เลขที่เอกสาร', docCode],
    ['รอบการฝึก', item.roundNumber],
    ['วันที่บันทึก', item.completedDate],
    ['เวลาบันทึก (ISO)', item.recordedAtIso ?? ''],
    ['ชื่อ-นามสกุลผู้ป่วย', patient.fullName],
    ['เพศ', patient.gender],
    ['อายุ (ปี)', patient.age],
    ['ประเภทโรคหลอดเลือดสมอง', patient.strokeType],
    ['ระยะเวลาหลังเกิดโรค (ปี)', patient.yearsSinceStroke],
    ['ผู้ดูแลหลัก', patient.caregiverName || '-'],
    ['แนวทางการรักษา', (patient.treatments ?? []).join(', ') || '-'],
    ['หมายเหตุการรักษา', patient.treatmentNote || '-'],
    ['คะแนนสะสมประจำรอบ', `${item.totalPoints}/100`],
    ['คะแนนความสมมาตรก่อนฝึก (%)', item.baselineSymmetryScore],
    ['คะแนนความสมมาตรหลังฝึก (%)', item.postSymmetryScore],
    ['ผลต่าง (%)', item.deltaPercent],
    ['ผลการประเมิน', item.passed ? 'ผ่าน (หลังฝึก > ก่อนฝึก)' : 'ไม่ผ่าน (หลังฝึก <= ก่อนฝึก)'],
    ['ความแม่นยำการฝึกเคลื่อนไหวเฉลี่ย (%)', item.averageAccuracy ?? '-'],
    ['จำนวนชุดฝึกในรอบ', item.sessionsCompleted ?? '-'],
    ['จำนวนรอบท่าแก้แขนขัดรวม', item.completedExerciseRounds ?? '-'],
    ['ท่าบริหารใบหน้า', facialList],
    ['ชุดฝึกการพูด', speechList],
    ['คะแนนเฉลี่ยฝึกการพูดจากไมโครโฟน (%)', item.speechAvgScore ?? '-'],
    ['ท่าฝึกการเคลื่อนไหว', item.movementExerciseTitle || STROKE_EXERCISE_META.poseName],
  ];

  const csvContent =
    '\uFEFF' +
    [['หัวข้อข้อมูล', 'รายละเอียด'], ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\r\n');

  const filename = `FaceCare-Report-Round-${item.roundNumber}.csv`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, filename);
  return filename;
}
