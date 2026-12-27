export type ScreenId =
  | 'auth'
  | 'home'
  | 'settings'
  | 'notifications'
  | 'guidance'
  | 'pre-scan'
  | 'facial-exercise'
  | 'speech-exercise'
  | 'exercise'
  | 'summary'
  | 'post-scan';

export type Gender = 'ชาย' | 'หญิง' | 'อื่นๆ';
export type AssistMode = 'caregiver' | 'self';

export interface PatientProfile {
  email: string;
  fullName: string;
  gender: Gender;
  dob: string;
  age: number;
  occupation: string;
  caregiverName: string;
  assistMode: AssistMode;
  strokeType: string;
  yearsSinceStroke: number;
  treatments: string[];
  treatmentNote: string;
}

export interface PatientSnapshot {
  fullName: string;
  gender: Gender;
  age: number;
  strokeType: string;
  yearsSinceStroke: number;
  caregiverName: string;
  treatments: string[];
  treatmentNote?: string;
}

export interface ExerciseHistoryItem {
  id: string;
  roundNumber: number;
  completedDate: string;
  recordedAtIso?: string;
  totalPoints: number;
  postSymmetryScore: number;
  baselineSymmetryScore: number;
  deltaPercent: number;
  passed: boolean;
  preScanImage?: string | null;
  postScanImage?: string | null;
  averageAccuracy?: number;
  sessionsCompleted?: number;
  completedExerciseRounds?: number;
  facialExercisesCompleted?: string[];
  speechExercisesCompleted?: string[];
  speechAvgScore?: number | null;
  movementExerciseTitle?: string;
  patientSnapshot?: PatientSnapshot;
}

export interface SessionResult {
  pointsEarned: number;
  averageAccuracy: number;
  completedPoses: number;
  perPoseScores: number[];
}

export interface ReminderSchedule {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
}

export interface AppState {
  isAuthenticated: boolean;
  profile: PatientProfile;
  currentRound: number;
  cumulativeScore: number;
  baselineSymmetry: number;
  preScanImage: string | null;
  notificationsEnabled: boolean;
  nextReminder: ReminderSchedule;
  history: ExerciseHistoryItem[];
  lastSession: SessionResult;
  sessionCountInRound?: number;
  totalExerciseRoundsInRound?: number;
  accuracySamplesInRound?: number[];
  lastSpeechAvgScore?: number | null;
  facialCompletedInRound?: boolean;
  speechCompletedInRound?: boolean;
}

export interface FaceScanPose {
  id: number;
  shortLabel: string;
  preInstruction: string;
  postInstruction: string;
}

export interface RuesiPose {
  id: number;
  title: string;
  durationSec: number;
  accuracyPercent: number;
  steps: string[];
}

export type FacialExpressionMode =
  | 'neutral'
  | 'open-mouth'
  | 'smile'
  | 'purse-lips'
  | 'puff-cheeks'
  | 'aa'
  | 'ii'
  | 'uu'
  | 'pa'
  | 'ma'
  | 'ba';

export interface FacialExerciseItem {
  id: string;
  title: string;
  durationSec: number;
  expression: FacialExpressionMode;
  instruction: string;
  voiceScript: string;
  tip: string;
}

export interface SpeechExerciseItem {
  id: string;
  title: string;
  syllables: Array<{
    text: string;
    expression: FacialExpressionMode;
  }>;
  targetReps: number;
  instruction: string;
  voiceScript: string;
  tip: string;
}
