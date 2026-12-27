import { useMemo, useState } from 'react';
import {
  THAI_MONTHS_FULL,
  formatThaiDateFromIso,
} from '../data/constants';
import type { ReminderSchedule } from '../types';

interface NotificationsScreenProps {
  enabled: boolean;
  reminder: ReminderSchedule;
  onBack: () => void;
  onSave: (reminder: ReminderSchedule, enabled: boolean) => void;
}

const WEEKDAYS_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const PRESET_TIMES = ['07:30', '09:00', '16:00', '18:30'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseIsoParts(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }
  return { year: y, month: m - 1, day: d };
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function NotificationsScreen({
  enabled: initialEnabled,
  reminder,
  onBack,
  onSave,
}: NotificationsScreenProps) {
  const initialDate = parseIsoParts(reminder.date);
  const [isEnabled, setIsEnabled] = useState(initialEnabled);
  const [selectedDate, setSelectedDate] = useState(reminder.date);
  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);

  const [initialHour, initialMinute] = reminder.time.split(':').map((v) => Number(v) || 0);
  const [hour, setHour] = useState(Math.max(0, Math.min(23, initialHour)));
  const [minute, setMinute] = useState(Math.max(0, Math.min(59, initialMinute)));
  const [savedNotice, setSavedNotice] = useState(false);

  const timeString = `${pad2(hour)}:${pad2(minute)}`;

  const todayIso = useMemo(() => {
    const now = new Date();
    return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const adjustHour = (delta: number) => {
    setHour((prev) => (prev + delta + 24) % 24);
  };

  const adjustMinute = (delta: number) => {
    setMinute((prev) => (prev + delta + 60) % 60);
  };

  const handleTimeInput = (val: string) => {
    const parts = val.split(':').map(Number);
    if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      setHour(Math.max(0, Math.min(23, parts[0])));
      setMinute(Math.max(0, Math.min(59, parts[1])));
    }
  };

  const handleSave = () => {
    onSave({ date: selectedDate, time: timeString }, isEnabled);
    setSavedNotice(true);
    window.setTimeout(() => {
      onBack();
    }, 650);
  };

  // Analog clock hand angles
  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;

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
            ตั้งค่าการแจ้งเตือน
          </h1>
        </div>

        <div className="w-11 justify-self-end" aria-hidden="true" />
      </header>

      <main className="flex-1 flex flex-col gap-gutter-md">
        {/* Enable Toggle & Summary Card */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <span className="font-title text-title-lg text-light-on-surface">
              แจ้งเตือนฝึกรอบถัดไป
            </span>
            <span className="font-body text-body-md text-light-on-surface-variant">
              {isEnabled
                ? `${formatThaiDateFromIso(selectedDate)} • เวลา ${timeString} น.`
                : 'ปิดการแจ้งเตือนชั่วคราว'}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isEnabled}
            aria-label="เปิดหรือปิดการแจ้งเตือน"
            onClick={() => setIsEnabled((prev) => !prev)}
            className={`inline-flex items-center w-12 h-7 p-1 rounded-full cursor-pointer shrink-0 transition-colors duration-state-change ease-out ${
              isEnabled ? 'bg-light-primary' : 'bg-light-surface-container-highest'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-light-on-primary transition-transform duration-state-change ease-out ${
                isEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </article>

        {/* Calendar Picker Card */}
        <article
          className={`bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm transition-opacity ${
            isEnabled ? 'opacity-100' : 'opacity-60'
          }`}
        >
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-primary text-[20px]"
                aria-hidden="true"
              >
                calendar_month
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                เลือกวันฝึกรอบถัดไป
              </h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="เดือนก่อนหน้า"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="เดือนถัดไป"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </header>

          <div className="text-center font-label text-label-lg text-light-primary">
            {THAI_MONTHS_FULL[viewMonth]} {viewYear + 543}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS_TH.map((dayLabel) => (
              <span
                key={dayLabel}
                className="py-1 font-label text-label-sm text-light-on-surface-variant"
              >
                {dayLabel}
              </span>
            ))}

            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-10" />;
              }
              const cellIso = toIsoDate(viewYear, viewMonth, day);
              const isSelected = cellIso === selectedDate;
              const isToday = cellIso === todayIso;
              return (
                <button
                  key={cellIso}
                  type="button"
                  onClick={() => setSelectedDate(cellIso)}
                  className={`h-10 w-full rounded-md font-mono text-body-md tabular-nums transition-colors duration-state-change ease-out cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary font-bold'
                      : isToday
                        ? 'bg-light-primary/10 text-light-primary border border-light-primary/40'
                        : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </article>

        {/* Analog Clock & Time Picker Card */}
        <article
          className={`bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-md transition-opacity ${
            isEnabled ? 'opacity-100' : 'opacity-60'
          }`}
        >
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-primary text-[20px]"
                aria-hidden="true"
              >
                schedule
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                ตั้งเวลาแจ้งเตือน
              </h2>
            </div>
            <input
              type="time"
              value={timeString}
              onChange={(e) => handleTimeInput(e.target.value)}
              aria-label="เลือกเวลาแจ้งเตือน"
              className="min-h-[38px] px-2.5 py-1 rounded-md bg-light-surface-container-low border border-light-outline-variant font-mono text-body-md tabular-nums text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </header>

          {/* Analog Clock + Hour/Minute Stepper Controls */}
          <div className="flex items-center justify-between gap-gutter-md">
            <svg
              viewBox="0 0 120 120"
              className="w-28 h-28 shrink-0"
              role="img"
              aria-label={`นาฬิกาแสดงเวลา ${timeString} น.`}
            >
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="#EDF3F4"
                stroke="#005A71"
                strokeWidth="3"
              />
              {/* 12 Hour Ticks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const ang = ((i * 30 - 90) * Math.PI) / 180;
                const inner = i % 3 === 0 ? 40 : 44;
                const outer = 48;
                return (
                  <line
                    key={i}
                    x1={60 + Math.cos(ang) * inner}
                    y1={60 + Math.sin(ang) * inner}
                    x2={60 + Math.cos(ang) * outer}
                    y2={60 + Math.sin(ang) * outer}
                    stroke={i % 3 === 0 ? '#005A71' : '#6F787D'}
                    strokeWidth={i % 3 === 0 ? 2.6 : 1.5}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Hour Hand */}
              <g transform={`rotate(${hourAngle} 60 60)`}>
                <line
                  x1="60"
                  y1="60"
                  x2="60"
                  y2="34"
                  stroke="#005A71"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
              {/* Minute Hand */}
              <g transform={`rotate(${minuteAngle} 60 60)`}>
                <line
                  x1="60"
                  y1="60"
                  x2="60"
                  y2="22"
                  stroke="#0E7490"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="60" cy="60" r="4.5" fill="#A73A00" />
            </svg>

            {/* Stepper Controls */}
            <div className="flex-1 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-center gap-2">
                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustHour(1)}
                    aria-label="เพิ่มชั่วโมง"
                    className="w-12 h-9 rounded-md bg-light-surface-container-low text-light-primary hover:bg-light-surface-container-high flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      keyboard_arrow_up
                    </span>
                  </button>
                  <span className="font-mono text-mono-lg-mobile text-light-primary tabular-nums leading-none py-1">
                    {pad2(hour)}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustHour(-1)}
                    aria-label="ลดชั่วโมง"
                    className="w-12 h-9 rounded-md bg-light-surface-container-low text-light-primary hover:bg-light-surface-container-high flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      keyboard_arrow_down
                    </span>
                  </button>
                </div>

                <span className="font-mono text-mono-lg-mobile text-light-on-surface-variant pb-1">
                  :
                </span>

                <div className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustMinute(5)}
                    aria-label="เพิ่ม 5 นาที"
                    className="w-12 h-9 rounded-md bg-light-surface-container-low text-light-primary hover:bg-light-surface-container-high flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      keyboard_arrow_up
                    </span>
                  </button>
                  <span className="font-mono text-mono-lg-mobile text-light-primary tabular-nums leading-none py-1">
                    {pad2(minute)}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustMinute(-5)}
                    aria-label="ลด 5 นาที"
                    className="w-12 h-9 rounded-md bg-light-surface-container-low text-light-primary hover:bg-light-surface-container-high flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      keyboard_arrow_down
                    </span>
                  </button>
                </div>

                <span className="font-label text-label-lg text-light-on-surface-variant pl-1">
                  น.
                </span>
              </div>
            </div>
          </div>

          {/* Quick Preset Times */}
          <div className="grid grid-cols-4 gap-gutter-xs">
            {PRESET_TIMES.map((preset) => {
              const active = timeString === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleTimeInput(preset)}
                  className={`min-h-[38px] px-1 py-1 rounded-md font-mono text-label-sm tabular-nums cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container-high'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </article>
      </main>

      {/* Footer Save CTA */}
      <footer className="flex flex-col gap-gutter-xs pt-gutter-xs pb-gutter-sm">
        {savedNotice && (
          <div
            role="status"
            className="rounded-md bg-success-container text-on-success-container px-gutter-md py-gutter-xs text-center font-label text-label-sm"
          >
            บันทึกวันและเวลาแจ้งเตือนเรียบร้อยแล้ว
          </div>
        )}
        <button
          type="button"
          onClick={handleSave}
          className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-lg py-gutter-sm rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-out cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            notifications_active
          </span>
          <span>บันทึกการแจ้งเตือนรอบถัดไป</span>
        </button>
      </footer>
    </div>
  );
}
