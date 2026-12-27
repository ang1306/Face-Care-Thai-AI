import { useEffect, useState } from 'react';
import {
  DEFAULT_APP_STATE,
  FACIAL_EXERCISES,
  SPEECH_EXERCISES,
  STROKE_EXERCISE_META,
  formatThaiDateNow,
} from '../data/constants';
import type {
  AppState,
  ExerciseHistoryItem,
  PatientProfile,
  ReminderSchedule,
  SessionResult,
} from '../types';

const LEGACY_STORAGE_KEY = 'face-care-thai-ai-state-v1';
const STORAGE_KEY = 'face-care-thai-ai-state-v2';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // One-time migration: clear previous rounds/history while keeping user profile & reminder
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw) as Partial<AppState>;
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return {
          ...DEFAULT_APP_STATE,
          isAuthenticated: legacy.isAuthenticated ?? DEFAULT_APP_STATE.isAuthenticated,
          notificationsEnabled:
            legacy.notificationsEnabled ?? DEFAULT_APP_STATE.notificationsEnabled,
          profile: {
            ...DEFAULT_APP_STATE.profile,
            ...(legacy.profile ?? {}),
          },
          nextReminder: {
            ...DEFAULT_APP_STATE.nextReminder,
            ...(legacy.nextReminder ?? {}),
          },
          currentRound: 1,
          cumulativeScore: 0,
          baselineSymmetry: 0,
          preScanImage: null,
          history: [],
        };
      }
      return DEFAULT_APP_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_APP_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      lastSession: {
        ...DEFAULT_APP_STATE.lastSession,
        ...(parsed.lastSession ?? {}),
      },
      nextReminder: {
        ...DEFAULT_APP_STATE.nextReminder,
        ...(parsed.nextReminder ?? {}),
      },
      history: Array.isArray(parsed.history) ? parsed.history : [],
      accuracySamplesInRound: Array.isArray(parsed.accuracySamplesInRound)
        ? parsed.accuracySamplesInRound
        : [],
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function useAppState() {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const updateProfile = (patch: Partial<PatientProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const setAuthenticated = (isAuthenticated: boolean) => {
    setState((prev) => ({ ...prev, isAuthenticated }));
  };

  const toggleNotifications = () => {
    setState((prev) => ({
      ...prev,
      notificationsEnabled: !prev.notificationsEnabled,
    }));
  };

  const setBaselineSymmetry = (score: number, preImage: string | null = null) => {
    setState((prev) => ({
      ...prev,
      baselineSymmetry: score,
      preScanImage: preImage,
    }));
  };

  const recordFacialComplete = () => {
    setState((prev) => ({
      ...prev,
      facialCompletedInRound: true,
    }));
  };

  const recordSpeechComplete = (avgScore: number | null) => {
    setState((prev) => ({
      ...prev,
      speechCompletedInRound: true,
      lastSpeechAvgScore: avgScore,
    }));
  };

  const recordExerciseSession = (session: SessionResult) => {
    setState((prev) => ({
      ...prev,
      lastSession: session,
      sessionCountInRound: (prev.sessionCountInRound ?? 0) + 1,
      totalExerciseRoundsInRound:
        (prev.totalExerciseRoundsInRound ?? 0) + session.completedPoses,
      accuracySamplesInRound: [
        ...(prev.accuracySamplesInRound ?? []),
        session.averageAccuracy,
      ],
      cumulativeScore: Math.min(
        100,
        Number((prev.cumulativeScore + session.pointsEarned).toFixed(1)),
      ),
    }));
  };

  const completePostAssessment = (
    postScore: number,
    postImage: string | null = null,
  ) => {
    setState((prev) => {
      const delta = postScore - prev.baselineSymmetry;
      const samples = prev.accuracySamplesInRound ?? [];
      const avgAccuracy =
        samples.length > 0
          ? Math.round(samples.reduce((sum, n) => sum + n, 0) / samples.length)
          : prev.lastSession.averageAccuracy;

      const newEntry: ExerciseHistoryItem = {
        id: `round-${prev.currentRound}-${Date.now()}`,
        roundNumber: prev.currentRound,
        completedDate: formatThaiDateNow(),
        recordedAtIso: new Date().toISOString(),
        totalPoints: 100,
        postSymmetryScore: postScore,
        baselineSymmetryScore: prev.baselineSymmetry,
        deltaPercent: delta,
        passed: postScore > prev.baselineSymmetry,
        preScanImage: prev.preScanImage,
        postScanImage: postImage,
        averageAccuracy: avgAccuracy,
        sessionsCompleted: prev.sessionCountInRound ?? 0,
        completedExerciseRounds: prev.totalExerciseRoundsInRound ?? 0,
        facialExercisesCompleted: FACIAL_EXERCISES.map((f) => f.title),
        speechExercisesCompleted: SPEECH_EXERCISES.map(
          (s) => `${s.title} (${s.targetReps} ครั้ง)`,
        ),
        speechAvgScore: prev.lastSpeechAvgScore ?? null,
        movementExerciseTitle: STROKE_EXERCISE_META.poseName,
        patientSnapshot: {
          fullName: prev.profile.fullName,
          gender: prev.profile.gender,
          age: prev.profile.age,
          strokeType: prev.profile.strokeType,
          yearsSinceStroke: prev.profile.yearsSinceStroke,
          caregiverName: prev.profile.caregiverName,
          treatments: [...prev.profile.treatments],
          treatmentNote: prev.profile.treatmentNote,
        },
      };
      // Keep base64 snapshots only on the latest 10 history items to protect localStorage quota
      const nextHistory = [newEntry, ...prev.history].map((item, idx) =>
        idx >= 10
          ? { ...item, preScanImage: null, postScanImage: null }
          : item,
      );
      return {
        ...prev,
        currentRound: prev.currentRound + 1,
        cumulativeScore: 0,
        preScanImage: null,
        sessionCountInRound: 0,
        totalExerciseRoundsInRound: 0,
        accuracySamplesInRound: [],
        lastSpeechAvgScore: null,
        facialCompletedInRound: false,
        speechCompletedInRound: false,
        history: nextHistory,
      };
    });
  };

  const updateNextReminder = (reminder: ReminderSchedule, enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      notificationsEnabled: enabled,
      nextReminder: reminder,
    }));
  };

  return {
    state,
    updateProfile,
    setAuthenticated,
    toggleNotifications,
    updateNextReminder,
    setBaselineSymmetry,
    recordFacialComplete,
    recordSpeechComplete,
    recordExerciseSession,
    completePostAssessment,
  };
}
