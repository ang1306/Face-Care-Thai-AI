interface GuidanceScreenProps {
  onBack: () => void;
  onStartExercise: () => void;
}

interface GuidanceSection {
  id: string;
  icon: string;
  title: string;
  tone: 'primary' | 'success' | 'warning' | 'error';
  items: string[];
}

const GUIDANCE_SECTIONS: GuidanceSection[] = [
  {
    id: 'prepare',
    icon: 'light_mode',
    title: 'การเตรียมสถานที่และอุปกรณ์',
    tone: 'primary',
    items: [
      'เลือกพื้นที่ที่มีแสงสว่างเพียงพอและไม่ย้อนแสง เพื่อให้กล้องตรวจจับใบหน้าและท่าทางได้ชัดเจน',
      'ใช้เก้าอี้ที่มีพนักพิงมั่นคง ไม่มีล้อเลื่อน และวางเท้าทั้งสองข้างราบกับพื้นได้พอดี',
      'วางโทรศัพท์ให้อยู่ในระดับสายตา ห่างจากใบหน้าประมาณ 40–60 เซนติเมตร',
    ],
  },
  {
    id: 'caregiver',
    icon: 'support_agent',
    title: 'คำแนะนำสำหรับผู้ดูแล',
    tone: 'primary',
    items: [
      'นั่งหรือยืนอยู่ด้านข้างผู้ป่วยในระยะที่สามารถช่วยประคองได้ทันทีเมื่อเสียสมดุล',
      'พูดให้กำลังใจอย่างใจเย็น ไม่เร่งจังหวะ และให้ผู้ป่วยทำเท่าที่ไหวในแต่ละท่า',
      'ช่วยสังเกตสีหน้า อาการเหนื่อยหอบ หรืออาการเวียนศีรษะระหว่างฝึกอยู่เสมอ',
    ],
  },
  {
    id: 'safety',
    icon: 'self_improvement',
    title: 'การฝึกฤาษีดัดตนอย่างปลอดภัย',
    tone: 'success',
    items: [
      'หายใจเข้าลึกและผ่อนลมหายใจออกยาวอย่างสม่ำเสมอ ห้ามกลั้นหายใจขณะค้างท่า',
      'ค่อย ๆ เคลื่อนไหวอย่างนุ่มนวล หากรู้สึกเจ็บตึงกล้ามเนื้อให้ผ่อนแรงลงทันที',
      'พักดื่มน้ำจิบเล็กน้อยได้หลังจบรอบ ควรฝึกสม่ำเสมอวันละ 1–2 รอบตามเวลาที่สะดวก',
    ],
  },
  {
    id: 'rules',
    icon: 'verified',
    title: 'กติกาการประเมินและคะแนนสะสม',
    tone: 'primary',
    items: [
      'ก่อนเริ่มฝึก ระบบจะให้สแกนประเมินใบหน้า 5 ท่าตามลำดับ (หน้าตรง → หันซ้าย → หันขวา → ยิ้ม → อา-อี-อู-โอ)',
      'หากผลความสมมาตรก่อนฝึกต่ำกว่า 70% จะเข้าสู่การฝึกบริหารใบหน้า ฝึกการพูด และท่าแก้แขนขัด (ฤๅษีดัดตนกลุ่มอัมพฤกษ์/อัมพาต) ทำซ้ำ 3 รอบ รอบละ 60 วินาที พร้อมเสียงอธิบายขั้นตอน',
      'เมื่อสะสมคะแนนครบ 100 คะแนน ระบบจะพาไปประเมินความสมมาตรใบหน้าหลังฝึกเพื่อติดตามพัฒนาการ',
    ],
  },
  {
    id: 'emergency',
    icon: 'emergency',
    title: 'สัญญาณเตือนฉุกเฉิน (F.A.S.T.)',
    tone: 'error',
    items: [
      'หยุดฝึกทันทีและโทรสายด่วนการแพทย์ฉุกเฉิน 1669 หากพบอาการเหล่านี้:',
      'ใบหน้าเบี้ยว มุมปากตก หรือหลับตาไม่สนิทมากขึ้นอย่างเฉียบพลัน',
      'แขนหรือขาอ่อนแรง ชาครึ่งซีก พูดไม่ชัด พูดลำบาก หรือเวียนศีรษะรุนแรง',
    ],
  },
];

const TONE_CLASSES: Record<
  GuidanceSection['tone'],
  { card: string; iconWrap: string; heading: string }
> = {
  primary: {
    card: 'bg-light-surface-container-lowest border-light-outline-variant',
    iconWrap: 'bg-light-primary/10 text-light-primary',
    heading: 'text-light-on-surface',
  },
  success: {
    card: 'bg-light-surface-container-lowest border-light-outline-variant',
    iconWrap: 'bg-success-container text-on-success-container',
    heading: 'text-light-on-surface',
  },
  warning: {
    card: 'bg-light-surface-container-lowest border-warning/40',
    iconWrap: 'bg-warning-container text-on-warning-container',
    heading: 'text-on-warning-container',
  },
  error: {
    card: 'bg-light-error-container/35 border-light-error/50',
    iconWrap: 'bg-light-error-container text-light-on-error-container',
    heading: 'text-light-on-error-container',
  },
};

export function GuidanceScreen({ onBack, onStartExercise }: GuidanceScreenProps) {
  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
      {/* Top Bar */}
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="ย้อนกลับ"
          className="justify-self-start inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <div className="flex flex-col items-center text-center justify-self-center">
          <span className="font-label text-label-sm text-light-on-surface-variant whitespace-nowrap">
            Face Care Thai AI
          </span>
          <h1 className="font-title text-title-lg text-light-on-surface whitespace-nowrap">
            คำแนะนำการฝึก
          </h1>
        </div>

        <div className="w-11 justify-self-end" aria-hidden="true" />
      </header>

      {/* Intro Banner */}
      <section className="bg-light-primary text-light-on-primary rounded-lg p-gutter-md flex items-start gap-gutter-sm">
        <span
          className="material-symbols-outlined text-[28px] shrink-0 mt-0.5"
          aria-hidden="true"
        >
          health_and_safety
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-title text-title-lg">
            คู่มือฝึกฟื้นฟูอย่างปลอดภัยและได้ผล
          </h2>
          <p className="font-body text-body-md opacity-95 text-pretty">
            กรุณาอ่านคำแนะนำด้านล่างก่อนเริ่มฝึก เพื่อความปลอดภัยของผู้ป่วยและความแม่นยำในการตรวจจับของ AI
          </p>
        </div>
      </section>

      {/* Full-Screen Structured Guidance Content */}
      <main className="flex-1 flex flex-col gap-gutter-md">
        {GUIDANCE_SECTIONS.map((section) => {
          const styles = TONE_CLASSES[section.tone];
          return (
            <article
              key={section.id}
              className={`border rounded-lg p-gutter-md flex flex-col gap-gutter-sm ${styles.card}`}
            >
              <header className="flex items-center gap-gutter-sm">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${styles.iconWrap}`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {section.icon}
                  </span>
                </div>
                <h2 className={`font-title text-title-lg ${styles.heading}`}>
                  {section.title}
                </h2>
              </header>

              <ul className="flex flex-col gap-gutter-xs pl-1 font-body text-body-lg text-light-on-surface leading-relaxed">
                {section.items.map((text, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                        section.tone === 'error' ? 'bg-light-error' : 'bg-light-primary'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-pretty">{text}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </main>

      {/* Footer Actions */}
      <footer className="flex flex-col gap-gutter-xs pt-gutter-xs pb-gutter-sm">
        <button
          type="button"
          onClick={onStartExercise}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-out cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            play_circle
          </span>
          <span>พร้อมเริ่มฝึกเลย</span>
        </button>

        <button
          type="button"
          onClick={onBack}
          className="w-full inline-flex items-center justify-center min-h-[44px] px-gutter-md py-gutter-xs rounded-lg text-light-on-surface-variant hover:text-light-primary font-label text-label-sm cursor-pointer"
        >
          กลับหน้าหลัก
        </button>
      </footer>
    </div>
  );
}
