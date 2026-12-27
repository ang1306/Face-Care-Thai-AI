import type {
  AppState,
  FaceScanPose,
  FacialExerciseItem,
  RuesiPose,
  SpeechExerciseItem,
} from '../types';

export const ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrAu42QTR2sNVz5FHpAZKe2yAO9rcCR-2QPkyclKeMNeM-ucpev6eaaDZCUhAu9hBMGXHT8J5NnDJCP3_e8wBkARPqmx57R0ZTzP8wS6NzYMUvFkZSMipJRcNNoDR1uHhGgQnD3B1XJtmRZ9KliKmqMwr8aJMLuUjCounOV1Bf-lYLVb78HeEVehlXE4G_NyN_1x0bbaw6JI-c9zWOv0J6tvr-Mq8wDMZsrO5BO71O4PbullheL6nyHr',
  aiRuesiDemo:
    'https://lh3.googleusercontent.com/aida/ALJJyrBDiBLjWHivhhzGztCnSExdCd1FLGYtLoGDWBinEe5pnryocBCeoDbLBIJnHltyiKwFtk_iawHUk5qSz8LYVtH49rWBaCW-ScCsW8eFgAe7DOunsYxyIn2PJM1YM7gIFyTeYL2vci6q2DkfnCPmyuvybQc-apwkuG5844iAY2BSHaUnvOm2nZ2ak5R345mEtjw4hT4z442o9D7cbECaq5XxzzZMbrPmwDoHtsjMEKUPDIqmwOQQFpX_APFi',
  patientExerciseCam:
    'https://lh3.googleusercontent.com/aida/ALJJyrCYunpnuNpKPNimnCP9vj-9KwFYV0MXKWgwytQLQhJhFUHA3AjuGcgpzW-RK-vCXMzQleP-NKkKn5eIkkOHN8yQeF8iGH3PmU8mVxfBuwTQ3vtOTuT5z1Kjgcw8FXmcdnDjc-Z8ZKpEuZhQEW2ayyFQjrMkW0-S9PTqjfP9zmpdUo6OiOnQYbZ-5N_DHAE-78KRThNtP8J6WfayPFJysnAODp-xpox347fG0wjsK4Kku-i0XQdLAl6J1AYRSWFT',
};

export const STROKE_TYPES = [
  'หลอดเลือดสมองตีบหรืออุดตัน',
  'หลอดเลือดสมองแตก',
  'สมองขาดเลือดชั่วคราว',
  'อยู่ระหว่างการตรวจ',
];

export const TREATMENT_OPTIONS = [
  'ทานยาต่อเนื่อง',
  'กายภาพบำบัด',
  'แพทย์แผนไทย',
  'พบแพทย์ตามนัด',
];

export const FACE_SCAN_POSES: FaceScanPose[] = [
  {
    id: 0,
    shortLabel: 'หน้าตรง',
    preInstruction: 'ท่าที่ 1 : มองหน้าตรงเข้ากล้อง นิ่งค้างไว้ 3 วินาที',
    postInstruction: 'ท่าที่ 1 : มองหน้าตรงเข้ากล้อง นิ่งค้างไว้ 3 วินาที',
  },
  {
    id: 1,
    shortLabel: 'หันซ้าย',
    preInstruction: 'ท่าที่ 2 : ค่อย ๆ หันหน้าไปทางซ้ายช้า ๆ',
    postInstruction: 'ท่าที่ 2 : ค่อย ๆ หันหน้าไปทางซ้ายช้า ๆ',
  },
  {
    id: 2,
    shortLabel: 'หันขวา',
    preInstruction: 'ท่าที่ 3 : ค่อย ๆ หันหน้าไปทางขวาช้า ๆ',
    postInstruction: 'ท่าที่ 3 : ค่อย ๆ หันหน้าไปทางขวาช้า ๆ',
  },
  {
    id: 3,
    shortLabel: 'ยิ้ม',
    preInstruction: 'ท่าที่ 4 : ยิ้มกว้างให้เห็นฟัน เพื่อตรวจความสมมาตรมุมปาก',
    postInstruction: 'ท่าที่ 4 : ยิ้มกว้างให้เห็นฟัน เพื่อตรวจความสมมาตรมุมปาก',
  },
  {
    id: 4,
    shortLabel: 'อา-อี-อู-โอ',
    preInstruction: 'ท่าที่ 5 : ออกเสียง "อา - อี - อู - โอ" ชัด ๆ เพื่อตรวจมุมปาก',
    postInstruction: 'ท่าที่ 5 : ออกเสียง "อา - อี - อู - โอ" ชัด ๆ เพื่อตรวจความสมมาตร',
  },
];

// อ้างอิงคู่มือ "ยืดเหยียด...ดัดตน..พ้นโรค ด้วยท่าฤๅษีดัดตน: กลุ่มอัมพฤกษ์/อัมพาต (Stroke)"
// เอกสาร Thai-Hermit-Exercise-7.pdf กรมการแพทย์แผนไทยและการแพทย์ทางเลือก (dtam.moph.go.th/news-release/49296/)
export const POINTS_PER_EXERCISE_ROUND = 5;

export const STROKE_EXERCISE_META = {
  seriesTitle: 'ยืดเหยียด...ดัดตน..พ้นโรค (กลุ่มอัมพฤกษ์/อัมพาต)',
  poseName: 'ท่าแก้แขนขัด (Arm Discomfort)',
  targetGroup:
    'ผู้ที่เป็นอัมพฤกษ์/อัมพาตครึ่งซีก (Hemiplegia/Hemiparesis) และอัมพาตท่อนล่าง (Paraplegia) สามารถปรับเป็นนั่งเก้าอี้ได้',
  totalRounds: 3,
  holdSeconds: 10,
  sourceUrl: 'https://www.dtam.moph.go.th/news-release/49296/#flipbook-df_49295/1/',
  muscles: [
    'pectoralis major',
    'deltoid',
    'biceps brachii',
    'flexor carpi radialis / ulnaris',
    'external oblique',
    'sternocleidomastoid',
  ],
  precautions: [
    'หลีกเลี่ยงการหันหน้าและบิดลำตัวอย่างรวดเร็ว',
    'หลีกเลี่ยงการบีบนวดแรงจนเกิดรอยช้ำหรือกดทับเส้นประสาท',
    'รักษาแนวไหล่ไม่ให้ยกสูงหรือห่อไหล่มากเกินไป',
  ],
  contraindications: [
    'เอ็นไหล่อักเสบระยะเฉียบพลัน หรือเพิ่งผ่าตัดบริเวณไหล่',
    'พังผืดทับเส้นประสาทข้อมือรุนแรง หรือเพิ่งผ่าตัดข้อมือ',
    'ข้อศอกอักเสบเฉียบพลัน หรือเพิ่งผ่าตัดข้อศอก',
    'กระดูกสันหลังส่วนอกหรือคออักเสบเฉียบพลัน',
  ],
};

export const RUESI_POSES: RuesiPose[] = [
  {
    id: 1,
    title: 'ท่าแก้แขนขัด (รอบที่ 1/3)',
    durationSec: 60,
    accuracyPercent: 95,
    steps: [
      'ท่าเตรียม: นั่งพับเพียบให้ปลายเท้าชี้ไปด้านที่แขนอ่อนแรง (หรือปรับเป็นนั่งเก้าอี้) วางมือทั้งสองข้างไว้ที่หน้าขา',
      'นำฝ่ามือข้างที่อ่อนแรงลงแนบพื้นชิดแนวหน้าแข้ง (หรือหน้าขา) ปลายนิ้วหันชี้ไปด้านหน้า ใช้มืออีกข้างจับที่ต้นแขน ลำตัวตั้งตรง',
      'ค่อย ๆ สูดลมหายใจเข้าเต็มที่ แล้วหันหน้าไปทางข้างที่อ่อนแรงให้มากที่สุดเท่าที่จะทำได้ พร้อมบีบนวดต้นแขนค้างไว้ประมาณ 10 วินาที',
      'ค่อย ๆ คลายย้อนกลับไปอยู่ท่าเตรียม',
    ],
  },
  {
    id: 2,
    title: 'ท่าแก้แขนขัด (รอบที่ 2/3)',
    durationSec: 60,
    accuracyPercent: 96,
    steps: [
      'ท่าเตรียม: นั่งพับเพียบให้ปลายเท้าชี้ไปด้านที่แขนอ่อนแรง (หรือปรับเป็นนั่งเก้าอี้) วางมือทั้งสองข้างไว้ที่หน้าขา',
      'นำฝ่ามือข้างที่อ่อนแรงลงแนบพื้นชิดแนวหน้าแข้ง (หรือหน้าขา) ปลายนิ้วหันชี้ไปด้านหน้า ใช้มืออีกข้างจับที่ต้นแขน ลำตัวตั้งตรง',
      'ค่อย ๆ สูดลมหายใจเข้าเต็มที่ แล้วหันหน้าไปทางข้างที่อ่อนแรงให้มากที่สุดเท่าที่จะทำได้ พร้อมบีบนวดต้นแขนค้างไว้ประมาณ 10 วินาที',
      'ค่อย ๆ คลายย้อนกลับไปอยู่ท่าเตรียม',
    ],
  },
  {
    id: 3,
    title: 'ท่าแก้แขนขัด (รอบที่ 3/3)',
    durationSec: 60,
    accuracyPercent: 97,
    steps: [
      'ท่าเตรียม: นั่งพับเพียบให้ปลายเท้าชี้ไปด้านที่แขนอ่อนแรง (หรือปรับเป็นนั่งเก้าอี้) วางมือทั้งสองข้างไว้ที่หน้าขา',
      'นำฝ่ามือข้างที่อ่อนแรงลงแนบพื้นชิดแนวหน้าแข้ง (หรือหน้าขา) ปลายนิ้วหันชี้ไปด้านหน้า ใช้มืออีกข้างจับที่ต้นแขน ลำตัวตั้งตรง',
      'ค่อย ๆ สูดลมหายใจเข้าเต็มที่ แล้วหันหน้าไปทางข้างที่อ่อนแรงให้มากที่สุดเท่าที่จะทำได้ พร้อมบีบนวดต้นแขนค้างไว้ประมาณ 10 วินาที',
      'ค่อย ๆ คลายย้อนกลับไปอยู่ท่าเตรียม (ครบ 3 รอบ)',
    ],
  },
];

export const FACIAL_EXERCISES: FacialExerciseItem[] = [
  {
    id: 'open-mouth',
    title: 'อ้าปาก',
    durationSec: 15,
    expression: 'open-mouth',
    instruction: 'ค่อย ๆ อ้าปากให้กว้างที่สุดเท่าที่ทำได้โดยไม่เจ็บ ค้างไว้แล้วผ่อนลง',
    voiceScript: 'ท่าที่ 1 อ้าปากค่ะ ค่อย ๆ อ้าปากให้กว้างที่สุด ค้างไว้ 3 วินาที แล้วผ่อนลงช้า ๆ ทำตามได้เลยค่ะ',
    tip: 'มองกระจกหรือกล้องเพื่อให้ขากรรไกรเปิดตรงกลาง',
  },
  {
    id: 'smile',
    title: 'ยิ้ม',
    durationSec: 15,
    expression: 'smile',
    instruction: 'ยกมุมปากทั้งสองข้างขึ้น ยิ้มกว้างให้เห็นฟันสม่ำเสมอกันทั้งซ้ายและขวา',
    voiceScript: 'ท่าที่ 2 ยิ้มค่ะ ยิ้มกว้าง ๆ ยกมุมปากทั้งสองข้างให้เสมอกัน ค้างไว้แล้วผ่อนลงค่ะ',
    tip: 'พยายามดึงมุมปากข้างที่อ่อนแรงขึ้นให้ใกล้เคียงอีกข้าง',
  },
  {
    id: 'purse-lips',
    title: 'เม้มปาก',
    durationSec: 15,
    expression: 'purse-lips',
    instruction: 'เม้มริมฝีปากบนและล่างเข้าหากันให้แน่น เกร็งกล้ามเนื้อรอบปากเล็กน้อย',
    voiceScript: 'ท่าที่ 3 เม้มปากค่ะ ปิดปากแล้วเม้มริมฝีปากให้แน่น ค้างไว้ 3 วินาที แล้วผ่อนคลายค่ะ',
    tip: 'ช่วยเสริมความแข็งแรงกล้ามเนื้อรอบปาก ลดอาการน้ำลายไหล',
  },
  {
    id: 'puff-cheeks',
    title: 'พองแก้ม',
    durationSec: 15,
    expression: 'puff-cheeks',
    instruction: 'สูดลมหายใจเข้าแล้วปิดปากให้สนิท เป่าลมให้แก้มทั้งสองข้างพองเท่ากัน',
    voiceScript: 'ท่าที่ 4 พองแก้มค่ะ ปิดปากให้สนิทแล้วอมลมให้แก้มทั้งสองข้างพองเท่า ๆ กัน ค้างไว้สักครู่แล้วปล่อยลมค่ะ',
    tip: 'ระวังอย่าให้ลมรั่วออกมุมปาก หากลมรั่วให้ช่วยใช้นิ้วแตะเบา ๆ',
  },
];

export const SPEECH_EXERCISES: SpeechExerciseItem[] = [
  {
    id: 'vowels-aa-ii-uu',
    title: 'ออกเสียง อา - อี - อู',
    syllables: [
      { text: 'อา', expression: 'aa' },
      { text: 'อี', expression: 'ii' },
      { text: 'อู', expression: 'uu' },
    ],
    targetReps: 3,
    instruction: 'เปล่งเสียงช้า ๆ ชัด ๆ เรียงตามจังหวะ "อา - อี - อู" ทำซ้ำให้ครบอย่างน้อย 3 ครั้ง',
    voiceScript: 'ฝึกออกเสียง อา อี อู ค่ะ เปล่งเสียงตามช้า ๆ นะคะ อา... อี... อู... ทำซ้ำให้ครบ 3 ครั้งค่ะ',
    tip: 'อ้าปากกว้างตอน "อา" ฉีกยิ้มตอน "อี" และทำปากจู๋ตอน "อู"',
  },
  {
    id: 'consonants-pa-ma-ba',
    title: 'ออกเสียง ปา - มา - บา',
    syllables: [
      { text: 'ปา', expression: 'pa' },
      { text: 'มา', expression: 'ma' },
      { text: 'บา', expression: 'ba' },
    ],
    targetReps: 3,
    instruction: 'ปิดริมฝีปากก่อนเปล่งเสียง "ปา - มา - บา" ให้ชัดถ้อยชัดคำ ทำซ้ำอย่างน้อย 3 ครั้ง',
    voiceScript: 'ฝึกออกเสียง ปา มา บา ค่ะ ปิดริมฝีปากให้สนิทก่อนเปล่งเสียงนะคะ ปา... มา... บา... ทำซ้ำให้ครบ 3 ครั้งค่ะ',
    tip: 'เน้นการประกบริมฝีปากเพื่อกระตุ้นกล้ามเนื้อรอบปากและการออกเสียง',
  },
];

export const DEFAULT_APP_STATE: AppState = {
  isAuthenticated: true,
  profile: {
    email: 'somsri.care@thaihealth.org',
    fullName: 'นายสมชาย รักสุข',
    gender: 'ชาย',
    dob: '1962-05-14',
    age: 64,
    occupation: 'ข้าราชการบำนาญ',
    caregiverName: 'คุณสมศรี',
    assistMode: 'caregiver',
    strokeType: 'หลอดเลือดสมองตีบหรืออุดตัน',
    yearsSinceStroke: 2,
    treatments: ['ทานยาต่อเนื่อง', 'กายภาพบำบัด'],
    treatmentNote: 'กายภาพบำบัดสัปดาห์ละ 2 ครั้ง และทานยาละลายลิ่มเลือด',
  },
  currentRound: 1,
  cumulativeScore: 0,
  baselineSymmetry: 0,
  preScanImage: null,
  notificationsEnabled: true,
  nextReminder: {
    date: getTomorrowIsoDate(),
    time: '09:00',
  },
  history: [],
  lastSession: {
    pointsEarned: 0,
    averageAccuracy: 0,
    completedPoses: 0,
    perPoseScores: [],
  },
  sessionCountInRound: 0,
  totalExerciseRoundsInRound: 0,
  accuracySamplesInRound: [],
  lastSpeechAvgScore: null,
  facialCompletedInRound: false,
  speechCompletedInRound: false,
};

export function getTomorrowIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export const THAI_MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

export function formatThaiDateFromIso(iso: string): string {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return iso;
  const [y, m, d] = parts;
  return `${d} ${THAI_MONTHS_SHORT[Math.max(0, Math.min(11, m - 1))]} ${y + 543}`;
}

export function getShortThaiName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'คุณสมชาย';
  const withoutPrefix = trimmed
    .replace(/^(นาย|นางสาว|นาง|คุณ|น\.ส\.)\s*/, '')
    .trim();
  const firstName = withoutPrefix.split(/\s+/)[0];
  return firstName ? `คุณ${firstName}` : trimmed;
}

export function formatThaiDateNow(): string {
  const now = new Date();
  const thaiYear = now.getFullYear() + 543;
  return `${now.getDate()} ${THAI_MONTHS_SHORT[now.getMonth()]} ${thaiYear}`;
}
