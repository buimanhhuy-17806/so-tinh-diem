import { useEffect, useState } from 'react';
import { checkForAppUpdate } from './core/updateChecker';
import { FreeModeScreen } from './screens/FreeModeScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { HomeScreen } from './screens/HomeScreen';
import { HostModeScreen } from './screens/HostModeScreen';
import { MonopolyScreen } from './screens/MonopolyScreen';
import { SetupScreen } from './screens/SetupScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { WerewolfScreen } from './screens/WerewolfScreen';
import { useGameStore } from './store/useGameStore';
import type { UpdateInfo } from './types/game';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const mode = useGameStore((s) => s.mode);
  const theme = useGameStore((s) => s.theme);
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    let active = true;
    checkForAppUpdate().then((info) => {
      if (active && info?.hasUpdate) {
        setUpdateInfo(info);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (screen === 'history') return <HistoryScreen />;
  if (screen === 'setup') return <SetupScreen />;
  if (screen === 'summary') return <SummaryScreen />;
  if (screen === 'play') {
    if (mode === 'host') return <HostModeScreen />;
    if (mode === 'monopoly') return <MonopolyScreen />;
    if (mode === 'werewolf') return <WerewolfScreen />;
    return <FreeModeScreen />;
  }

  return (
    <HomeScreen
      updateInfo={updateInfo}
      onDismissUpdate={() => setUpdateInfo(null)}
    />
  );
}
