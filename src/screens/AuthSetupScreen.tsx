import { useState, type FormEvent } from 'react';
import { SafeImage } from '../components/SafeImage';
import { ASSETS } from '../data/constants';
import type { AssistMode, PatientProfile } from '../types';

interface AuthSetupScreenProps {
  profile: PatientProfile;
  onSaveAndContinue: (patch: Partial<PatientProfile>) => void;
}

export function AuthSetupScreen({ profile, onSaveAndContinue }: AuthSetupScreenProps) {
  const [step, setStep] = useState<'login' | 'setup'>('login');
  const [email, setEmail] = useState(profile.email);
  const [password, setPassword] = useState('••••••••');
  const [fullName, setFullName] = useState(profile.fullName);
  const [age, setAge] = useState(String(profile.age));
  const [caregiverName, setCaregiverName] = useState(profile.caregiverName);
  const [assistMode, setAssistMode] = useState<AssistMode>(profile.assistMode);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setStep('setup');
  };

  const handleSetupSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveAndContinue({
      email: email.trim() || profile.email,
      fullName: fullName.trim() || profile.fullName,
      age: Math.max(1, Number(age) || profile.age),
      caregiverName: caregiverName.trim() || profile.caregiverName,
      assistMode,
    });
  };

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-lg flex flex-col justify-between gap-gutter-lg">
      <main className="flex flex-col gap-gutter-lg">
        {/* Brand Header */}
        <header className="flex items-center gap-gutter-md pt-gutter-sm">
          <SafeImage
            src={ASSETS.logo}
            alt="โลโก้ Face Care Thai AI สไตล์การออกกำลังกายที่ให้ความสบายใจ"
            className="w-16 h-16 rounded-lg object-cover border border-light-outline-variant shrink-0"
            fallbackIcon="self_improvement"
          />
          <h1 className="font-display text-display-lg-mobile text-light-on-surface text-balance">
            Face Care <span className="text-on-success-container">Thai AI</span>
          </h1>
        </header>

        {/* Step Switcher */}
        <div
          className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container"
          role="tablist"
          aria-label="ขั้นตอนการเริ่มต้น"
        >
          <button
            type="button"
            role="tab"
            aria-selected={step === 'login'}
            onClick={() => setStep('login')}
            className={`min-h-[44px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-lg transition-colors duration-state-change ease-out cursor-pointer whitespace-nowrap ${
              step === 'login'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'bg-transparent text-light-on-surface-variant'
            }`}
          >
            1. เข้าสู่ระบบ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={step === 'setup'}
            onClick={() => setStep('setup')}
            className={`min-h-[44px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-lg transition-colors duration-state-change ease-out cursor-pointer whitespace-nowrap ${
              step === 'setup'
                ? 'bg-light-surface-container-lowest text-light-primary'
                : 'bg-transparent text-light-on-surface-variant'
            }`}
          >
            2. การตั้งค่า
          </button>
        </div>

        {/* Panel 1: Email Login */}
        {step === 'login' ? (
          <section aria-label="เข้าสู่ระบบด้วยอีเมล" className="flex flex-col gap-gutter-md">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  เข้าสู่ระบบด้วยอีเมล
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  ใช้อีเมลของผู้ป่วยหรือผู้ดูแลเพื่อใช้งาน
                </p>
              </header>

              <form className="flex flex-col gap-gutter-md" onSubmit={handleLoginSubmit}>
                <label className="w-full flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    อีเมลผู้ใช้งาน
                  </span>
                  <div className="relative flex items-center">
                    <span
                      className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[20px]"
                      aria-hidden="true"
                    >
                      mail
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="somsri.care@gmail.com"
                      inputMode="email"
                      required
                      className="w-full min-h-[48px] pl-10 pr-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                    />
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    ระบบจะส่งการแจ้งเตือนไปยังอีเมลนี้
                  </span>
                </label>

                <label className="w-full flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">รหัสผ่าน</span>
                  <div className="relative flex items-center">
                    <span
                      className="material-symbols-outlined absolute left-3 text-light-on-surface-variant text-[20px]"
                      aria-hidden="true"
                    >
                      lock
                    </span>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                      className="w-full min-h-[48px] pl-10 pr-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-out cursor-pointer mt-gutter-xs"
                >
                  <span>เข้าสู่ระบบและการตั้งค่า</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </form>
            </article>
          </section>
        ) : (
          /* Panel 2: Patient Profile Setup */
          <section aria-label="ตั้งค่าข้อมูลผู้ป่วย" className="flex flex-col gap-gutter-md">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <header className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-lg text-light-on-surface">
                  ตั้งค่าข้อมูลผู้ป่วย
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  เพื่อให้ AI ปรับการตรวจจับใบหน้าและท่าฤาษีดัดตนให้เหมาะสม
                </p>
              </header>

              <form className="flex flex-col gap-gutter-md" onSubmit={handleSetupSubmit}>
                <label className="w-full flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    ชื่อ-นามสกุลผู้ป่วย
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="w-full flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      อายุ (ปี)
                    </span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={120}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                      className="w-full min-h-[48px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg font-mono tabular-nums text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                    />
                  </label>

                  <label className="w-full flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-light-on-surface">
                      ผู้ดูแลหลัก
                    </span>
                    <input
                      type="text"
                      value={caregiverName}
                      onChange={(e) => setCaregiverName(e.target.value)}
                      className="w-full min-h-[48px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">
                    ลักษณะผู้ใช้งานขณะฝึก
                  </span>
                  <div className="grid grid-cols-2 gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setAssistMode('caregiver')}
                      className={`min-h-[48px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-lg cursor-pointer ${
                        assistMode === 'caregiver'
                          ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                      }`}
                    >
                      มีผู้ดูแลช่วยประคอง
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssistMode('self')}
                      className={`min-h-[48px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-lg cursor-pointer ${
                        assistMode === 'self'
                          ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                      }`}
                    >
                      ฝึกด้วยตนเอง
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-out cursor-pointer mt-gutter-xs"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    face
                  </span>
                  <span>บันทึกและเริ่มสแกนใบหน้า</span>
                </button>
              </form>
            </article>
          </section>
        )}
      </main>

      {/* Caregiver Note Footer */}
      <footer className="bg-light-surface-container-low rounded-lg p-gutter-md flex items-start gap-gutter-sm">
        <span
          className="material-symbols-outlined text-light-primary text-[22px] shrink-0"
          aria-hidden="true"
        >
          support_agent
        </span>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty tracking-tight">
          คำแนะนำผู้ดูแล : เตรียมพื้นที่ที่มีแสงสว่าง
          <span className="whitespace-nowrap">เพียงพอ</span>{' '}
          และวางโทรศัพท์ให้อยู่ในระดับสายตาของผู้ป่วย
        </p>
      </footer>
    </div>
  );
}
