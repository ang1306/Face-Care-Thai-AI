/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { useAppState } from './hooks/useAppState';
import { AuthSetupScreen } from './screens/AuthSetupScreen';
import { ExerciseScreen } from './screens/ExerciseScreen';
import { FacialExerciseScreen } from './screens/FacialExerciseScreen';
import { GuidanceScreen } from './screens/GuidanceScreen';
import { HomeScreen } from './screens/HomeScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { PostScanScreen } from './screens/PostScanScreen';
import { PreScanScreen } from './screens/PreScanScreen';
import { ScoreSummaryScreen } from './screens/ScoreSummaryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SpeechExerciseScreen } from './screens/SpeechExerciseScreen';
import type { ScreenId } from './types';

export default function App() {
  const {
    state,
    updateProfile,
    setAuthenticated,
    updateNextReminder,
    setBaselineSymmetry,
    recordFacialComplete,
    recordSpeechComplete,
    recordExerciseSession,
    completePostAssessment,
  } = useAppState();

  const [screen, setScreen] = useState<ScreenId>(
    state.isAuthenticated ? 'home' : 'auth',
  );

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  const navigate = (next: ScreenId) => {
    setScreen(next);
  };

  return (
    <div className="min-h-screen w-full bg-light-surface-container md:bg-light-surface-container flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-light-surface text-light-on-surface md:border-x md:border-light-outline-variant/60 md:shadow-sm">
        {screen === 'auth' && (
          <AuthSetupScreen
            profile={state.profile}
            onSaveAndContinue={(patch) => {
              updateProfile(patch);
              setAuthenticated(true);
              navigate('pre-scan');
            }}
          />
        )}

        {screen === 'home' && (
          <HomeScreen
            profile={state.profile}
            currentRound={state.currentRound}
            cumulativeScore={state.cumulativeScore}
            notificationsEnabled={state.notificationsEnabled}
            nextReminder={state.nextReminder}
            history={state.history}
            onOpenNotifications={() => navigate('notifications')}
            onOpenGuidance={() => navigate('guidance')}
            onOpenSettings={() => navigate('settings')}
            onStartExercise={() => navigate('pre-scan')}
            onStartPostAssessment={() => navigate('post-scan')}
          />
        )}

        {screen === 'notifications' && (
          <NotificationsScreen
            enabled={state.notificationsEnabled}
            reminder={state.nextReminder}
            onBack={() => navigate('home')}
            onSave={(reminder, enabled) => updateNextReminder(reminder, enabled)}
          />
        )}

        {screen === 'guidance' && (
          <GuidanceScreen
            onBack={() => navigate('home')}
            onStartExercise={() => navigate('pre-scan')}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            profile={state.profile}
            onBack={() => navigate('home')}
            onSave={(patch) => updateProfile(patch)}
            onSignOut={() => {
              setAuthenticated(false);
              navigate('auth');
            }}
          />
        )}

        {screen === 'pre-scan' && (
          <PreScanScreen
            onBack={() => navigate('home')}
            onPassToFacialExercise={(baselineScore, preImage) => {
              setBaselineSymmetry(baselineScore, preImage);
              navigate('facial-exercise');
            }}
          />
        )}

        {screen === 'facial-exercise' && (
          <FacialExerciseScreen
            onBack={() => navigate('pre-scan')}
            onComplete={() => {
              recordFacialComplete();
              navigate('speech-exercise');
            }}
          />
        )}

        {screen === 'speech-exercise' && (
          <SpeechExerciseScreen
            onBack={() => navigate('facial-exercise')}
            onComplete={(avgScore) => {
              recordSpeechComplete(avgScore);
              navigate('exercise');
            }}
          />
        )}

        {screen === 'exercise' && (
          <ExerciseScreen
            onBack={() => navigate('speech-exercise')}
            onCompleteSession={(result) => {
              recordExerciseSession(result);
              navigate('summary');
            }}
          />
        )}

        {screen === 'summary' && (
          <ScoreSummaryScreen
            cumulativeScore={state.cumulativeScore}
            lastSession={state.lastSession}
            onStartNextRound={() => navigate('exercise')}
            onGoPostScan={() => {
              if (state.cumulativeScore >= 100) {
                navigate('post-scan');
              }
            }}
            onGoHome={() => navigate('home')}
          />
        )}

        {screen === 'post-scan' && (
          <PostScanScreen
            patientFullName={state.profile.fullName}
            baselineSymmetry={state.baselineSymmetry}
            preScanImage={state.preScanImage}
            onBack={() => navigate('summary')}
            onSavePassAndGoHome={(postScore, postImage) => {
              completePostAssessment(postScore, postImage);
              navigate('home');
            }}
            onContinueTraining={() => navigate('exercise')}
          />
        )}
      </div>
    </div>
  );
}
