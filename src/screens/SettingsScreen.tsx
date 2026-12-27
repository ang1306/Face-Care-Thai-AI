import { useState } from 'react';
import { STROKE_TYPES, TREATMENT_OPTIONS } from '../data/constants';
import type { Gender, PatientProfile } from '../types';

interface SettingsScreenProps {
  profile: PatientProfile;
  onBack: () => void;
  onSave: (patch: Partial<PatientProfile>) => void;
  onSignOut: () => void;
}

const GENDERS: Gender[] = ['ชาย', 'หญิง', 'อื่นๆ'];

function calculateAgeFromDob(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

export function SettingsScreen({
  profile,
  onBack,
  onSave,
  onSignOut,
}: SettingsScreenProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [dob, setDob] = useState(profile.dob);
  const [age, setAge] = useState(String(profile.age));
  const [occupation, setOccupation] = useState(profile.occupation);
  const [strokeType, setStrokeType] = useState(profile.strokeType);
  const [yearsSinceStroke, setYearsSinceStroke] = useState(String(profile.yearsSinceStroke));
  const [treatments, setTreatments] = useState<string[]>(profile.treatments);
  const [treatmentNote, setTreatmentNote] = useState(profile.treatmentNote);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleDobChange = (nextDob: string) => {
    setDob(nextDob);
    const computed = calculateAgeFromDob(nextDob);
    if (computed !== null) {
      setAge(String(computed));
    }
  };

  const toggleTreatment = (option: string) => {
    setTreatments((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option],
    );
  };

  const handleSave = () => {
    onSave({
      fullName: fullName.trim() || profile.fullName,
      gender,
      dob,
      age: Math.max(0, Number(age) || profile.age),
      occupation: occupation.trim(),
      strokeType,
      yearsSinceStroke: Math.max(0, Number(yearsSinceStroke) || 0),
      treatments,
      treatmentNote: treatmentNote.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => {
      onBack();
    }, 600);
  };

  return (
    <div className="min-h-screen w-full px-gutter-md py-gutter-md flex flex-col gap-gutter-md">
      {/* Task Flow Top Bar */}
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
            การตั้งค่า
          </h1>
        </div>

        <div className="w-11 justify-self-end" aria-hidden="true" />
      </header>

      <main className="flex flex-col gap-gutter-md">
        {/* Card 1: Personal Info */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary text-[20px]" aria-hidden="true">
              person
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">ข้อมูลส่วนตัว</h2>
          </header>

          <label className="w-full flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              ชื่อ-นามสกุลผู้ป่วย
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="กรอกชื่อ-นามสกุล"
              className="w-full min-h-[48px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            />
          </label>

          {/* Gender */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">เพศ</span>
            <div className="grid grid-cols-3 gap-gutter-xs" role="radiogroup" aria-label="เพศ">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={gender === g}
                  onClick={() => setGender(g)}
                  className={`min-h-[44px] px-gutter-sm py-gutter-xs rounded-md font-label text-label-lg cursor-pointer ${
                    gender === g
                      ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* DOB & Age */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="w-full flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">
                วันเดือนปีเกิด
              </span>
              <input
                type="date"
                value={dob}
                onChange={(e) => handleDobChange(e.target.value)}
                className="w-full min-h-[48px] px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md font-mono tabular-nums text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
              />
            </label>

            <label className="w-full flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">อายุ (ปี)</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={120}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full min-h-[48px] px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg font-mono tabular-nums text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
              />
            </label>
          </div>

          <label className="w-full flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">อาชีพ</span>
            <input
              type="text"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
              placeholder="ระบุอาชีพปัจจุบันหรือก่อนเกษียณ"
              className="w-full min-h-[48px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
            />
          </label>
        </article>

        {/* Card 2: Stroke Medical History */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <header className="flex items-center gap-gutter-xs">
            <span className="material-symbols-outlined text-light-primary text-[20px]" aria-hidden="true">
              medical_information
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              ประวัติโรคหลอดเลือดสมอง
            </h2>
          </header>

          {/* Stroke Type */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              ประเภทของโรคหลอดเลือดสมอง
            </span>
            <div
              className="grid grid-cols-1 gap-gutter-xs"
              role="radiogroup"
              aria-label="ประเภทของโรคหลอดเลือดสมอง"
            >
              {STROKE_TYPES.map((type) => {
                const selected = strokeType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setStrokeType(type)}
                    className={`min-h-[48px] px-gutter-md py-gutter-sm rounded-md font-label text-label-lg text-left flex items-center justify-between cursor-pointer ${
                      selected
                        ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface'
                    }`}
                  >
                    <span>{type}</span>
                    {selected && (
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Years since stroke */}
          <label className="w-full flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">เป็นมาแล้วกี่ปี</span>
            <div className="relative flex items-center">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={yearsSinceStroke}
                onChange={(e) => setYearsSinceStroke(e.target.value)}
                className="w-full min-h-[48px] pl-gutter-md pr-12 py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-lg font-mono tabular-nums text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none"
              />
              <span className="absolute right-4 font-label text-label-lg text-light-on-surface-variant">
                ปี
              </span>
            </div>
          </label>

          {/* Current Treatments */}
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              การรักษาปัจจุบัน (เลือกได้มากกว่า 1 ข้อ)
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {TREATMENT_OPTIONS.map((option) => {
                const selected = treatments.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTreatment(option)}
                    className={`min-h-[40px] px-gutter-md py-gutter-xs rounded-full font-label text-label-sm cursor-pointer ${
                      selected
                        ? 'border-2 border-light-primary bg-light-surface-container-low text-light-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={2}
              value={treatmentNote}
              onChange={(e) => setTreatmentNote(e.target.value)}
              placeholder="รายละเอียดการรักษาเพิ่มเติม (ถ้ามี)..."
              className="w-full px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-2 focus:ring-light-primary focus:outline-none mt-gutter-xs"
            />
          </div>
        </article>
      </main>

      {/* Primary Save Action */}
      <footer className="flex flex-col gap-gutter-sm pt-gutter-xs pb-gutter-sm">
        {savedNotice && (
          <div
            role="status"
            className="rounded-md bg-success-container text-on-success-container px-gutter-md py-gutter-xs text-center font-label text-label-sm"
          >
            บันทึกข้อมูลผู้ป่วยเรียบร้อยแล้ว
          </div>
        )}
        <button
          type="button"
          onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-out cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            save
          </span>
          <span>บันทึกข้อมูลผู้ป่วย</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md py-gutter-xs rounded-lg text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low font-label text-label-sm transition-colors duration-state-change ease-out cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            logout
          </span>
          <span>สลับบัญชีหรือกลับหน้าเข้าสู่ระบบ</span>
        </button>
      </footer>
    </div>
  );
}
