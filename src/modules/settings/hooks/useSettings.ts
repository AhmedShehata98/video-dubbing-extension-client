import { useEffect, useState } from 'react';
import { getSettings, updateSettings, watchSettings, type Settings } from '../services/store';

/** `settings` is null until storage has been read. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    let isActive = true;
    void getSettings().then((value) => {
      if (isActive) setSettings(value);
    });
    const unwatch = watchSettings(setSettings);
    return () => {
      isActive = false;
      unwatch();
    };
  }, []);

  return { settings, update: updateSettings };
}
