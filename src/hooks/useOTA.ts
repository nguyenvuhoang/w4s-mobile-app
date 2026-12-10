import * as Updates from 'expo-updates';
import { useState, useCallback, useRef } from 'react';

export type OTAPriority = 'force' | 'normal';

const CHECK_TIMEOUT_MS = 15000; // 15s timeout for metadata check
const FETCH_TIMEOUT_MS = 45000; // 45s timeout for bundle download

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number, errorMessage: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(errorMessage)), timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer);
  });
};

const parseUpdateMessage = (message: string) => {
  return Object.fromEntries(
    message
      .split(';')
      .map(item => item.split('='))
      .filter(([k, v]) => k && v)
  );
};

export const useOTA = () => {
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isUpdateReady, setIsUpdateReady] = useState(false);
  const [otaError, setOtaError] = useState<Error | null>(null);

  const [priority, setPriority] = useState<OTAPriority>('normal');
  const inFlightCheckRef = useRef<Promise<{ isAvailable: boolean; priority: OTAPriority }> | null>(null);

  const clearOtaError = () => {
    setOtaError(null);
  };

  const checkForUpdates = useCallback(async (): Promise<{ isAvailable: boolean; priority: OTAPriority }> => {
    if (inFlightCheckRef.current) {
      return inFlightCheckRef.current;
    }

    const checkPromise = (async () => {
      console.log('[OTA] Checking for updates...');

      try {
        if (__DEV__ || !Updates.isEnabled) {
          console.log('[OTA] Updates disabled or in dev mode.');
          return { isAvailable: false, priority: 'normal' as OTAPriority };
        }

        const update = await withTimeout(
          Updates.checkForUpdateAsync(),
          CHECK_TIMEOUT_MS,
          '[OTA] Check for updates timed out'
        );

        console.log('[OTA] Check result:', update);

        if (!update.isAvailable) {
          console.log('[OTA] No update available.');
          return { isAvailable: false, priority: 'normal' as OTAPriority };
        }

        let manifest = update.manifest;
        if (typeof manifest === 'string') {
          try {
            manifest = JSON.parse(manifest);
          } catch (e) {
            console.log('[OTA] Failed to parse manifest string:', e);
          }
        }

        const manifestExtra = (manifest as any)?.extra;
        const manifestExtraPriority =
          manifestExtra?.expoClient?.extra?.otaPriority ??
          manifestExtra?.otaPriority;

        const message =
          (manifest as any)?.message ?? '';

        console.log('[OTA] Update message:', message);
        console.log('[OTA] Extra priority:', manifestExtraPriority);

        const meta = parseUpdateMessage(message);

        const isForceByManifest =
          manifestExtraPriority === 'force' ||
          meta.priority === 'force' ||
          message.toLowerCase().includes('priority=force');

        // Nếu đang chạy bản gốc nhúng từ Store/APK (chưa từng nạp OTA nào) và có bản OTA khả dụng
        // -> Mặc định ép Force cập nhật luôn ở lần đầu mở app
        const isEmbedded = Updates.isEmbeddedLaunch;

        const otaPriority: OTAPriority =
          isForceByManifest || isEmbedded ? 'force' : 'normal';

        console.log('[OTA] Priority determined:', otaPriority, {
          isEmbedded,
          isForceByManifest,
        });

        setPriority(otaPriority);

        if (otaPriority === 'force') {
          setIsUpdateAvailable(true);
        } else {
          // Tải update im lặng trong background
          console.log('[OTA] Normal update. Fetching silently in background...');
          setIsDownloading(true);
          try {
            await withTimeout(
              Updates.fetchUpdateAsync(),
              FETCH_TIMEOUT_MS,
              '[OTA] Silent fetch timed out'
            );
            console.log('[OTA] Silent update downloaded successfully. Will apply on next launch.');
          } catch (fetchErr: any) {
            console.log('[OTA] Silent fetch error:', fetchErr);
            setOtaError(fetchErr);
          } finally {
            setIsDownloading(false);
          }
        }

        return { isAvailable: true, priority: otaPriority };
      } catch (error: any) {
        console.log('[OTA] Check error:', error);
        setOtaError(error);
        return { isAvailable: false, priority: 'normal' as OTAPriority };
      } finally {
        inFlightCheckRef.current = null;
      }
    })();

    inFlightCheckRef.current = checkPromise;
    return checkPromise;
  }, []);

  const startUpdate = useCallback(async () => {
    if (!isUpdateAvailable || isDownloading) {
      return;
    }

    setIsDownloading(true);

    try {
      console.log('[OTA] Fetching update...');

      await withTimeout(
        Updates.fetchUpdateAsync(),
        FETCH_TIMEOUT_MS,
        '[OTA] Fetch update timed out'
      );

      console.log('[OTA] Update downloaded.');

      setIsDownloading(false);

      if (priority === 'force') {
        console.log('[OTA] Force update.');

        // UI sẽ hiển thị popup bắt restart
        setIsUpdateReady(true);
      } else {
        console.log(
          '[OTA] Normal update. Will apply on next launch.'
        );

        // Không cần làm gì thêm
        // OTA sẽ tự áp dụng ở lần mở app tiếp theo
      }
    } catch (error: any) {
      console.log('[OTA] Fetch error:', error);

      setOtaError(error);
      setIsDownloading(false);
    }
  }, [isUpdateAvailable, isDownloading, priority]);

  const reloadApp = useCallback(async () => {
    try {
      console.log('[OTA] Reloading app...');

      await Updates.reloadAsync();
    } catch (error: any) {
      console.log('[OTA] Reload error:', error);

      setOtaError(error);
    }
  }, []);

  return {
    isUpdateAvailable,
    isDownloading,
    isUpdateReady,
    priority,
    startUpdate,
    reloadApp,
    otaError,
    clearOtaError,
    checkForUpdates,
  };
};
