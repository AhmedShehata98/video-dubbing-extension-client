import { Route, Routes, useNavigate } from 'react-router-dom';
import { SettingsScreen, useSettings } from '@/modules/settings';
import { Loading } from '@/shared/ui/layout';
import { useActiveTab } from '../hooks/useActiveTab';
import { JobScreen } from './JobScreen';
import { ModeScreen } from './ModeScreen';
import { OnboardingScreen } from './OnboardingScreen';
import { UnsupportedScreen } from './StatusScreens';

export function PopupRoutes() {
  const { settings } = useSettings();
  const tab = useActiveTab();
  const navigate = useNavigate();

  if (!settings || !tab) return <Loading label="Loading" />;
  if (!settings.isOnboarded) return <OnboardingScreen />;

  const openSettings = () => void navigate('/settings');
  const goHome = () => void navigate('/');

  return (
    <Routes>
      <Route
        path="/"
        element={
          tab.video ? (
            <JobScreen
              tab={tab}
              onOpenSettings={openSettings}
              onOpenDubbingSettings={() => void navigate('/settings/dubbing')}
              onCompareModes={() => void navigate('/mode')}
            />
          ) : (
            <UnsupportedScreen onOpenSettings={openSettings} />
          )
        }
      />
      <Route path="/mode" element={<ModeScreen onDone={goHome} />} />
      <Route path="/settings" element={<SettingsScreen onBack={goHome} />} />
      <Route
        path="/settings/dubbing"
        element={<SettingsScreen onBack={goHome} initialTab="dubbing" />}
      />
    </Routes>
  );
}
