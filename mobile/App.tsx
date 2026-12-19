import React, { useState } from 'react';
import SplashScreen from 'components/SplashScreen';
import OnboardingScreen from 'components/OnboardingScreen';
import AppNavigator from 'components/AppNavigator';
import { StatusBar } from 'expo-status-bar';

import './global.css';

type AppState = 'splash' | 'onboarding' | 'app';

export default function App() {
  const [appState, setAppState] = useState<AppState>('splash');

  const handleSplashComplete = () => {
    setAppState('onboarding');
  };

  const handleStartLearning = () => {
    setAppState('app');
  };

  const renderScreen = () => {
    switch (appState) {
      case 'splash':
        return <SplashScreen onComplete={handleSplashComplete} />;
      case 'onboarding':
        return <OnboardingScreen onStartLearning={handleStartLearning} />;
      case 'app':
        return <AppNavigator />;
      default:
        return <SplashScreen onComplete={handleSplashComplete} />;
    }
  };

  return (
    <>
      {renderScreen()}
      <StatusBar style="auto" />
    </>
  );
}
