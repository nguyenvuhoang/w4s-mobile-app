import StorageKey from '@/constants/StorageKey';
import { useOTAContext } from '@/contexts/OTAContext';
import StorageService from '@/services/StorageService';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const { checkForOtaUpdates } = useOTAContext();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const checkStatusAndNavigate = async () => {
      try {
        // Check for force OTA update before navigating
        try {
          const updateCheck = await Promise.race([
            checkForOtaUpdates(),
            new Promise<{ isAvailable: boolean; priority: string }>((resolve) =>
              setTimeout(() => resolve({ isAvailable: false, priority: 'normal' }), 3000)
            ),
          ]);

          if (updateCheck?.isAvailable && updateCheck?.priority === 'force') {
            console.log('[Index] Force OTA update detected. Blocking navigation.');
            return;
          }
        } catch (otaErr) {
          console.log('[Index] OTA check error or timeout:', otaErr);
        }

        const [seenIntro, isVerifyFirstLogin] = await Promise.all([
          StorageService.getAsyncItem(StorageKey.hasSeenIntro),
          StorageService.getAsyncItem(StorageKey.isVerifyFirstLogin),
        ]);
        const hasSeenIntro = seenIntro == 'true';
        const isLogged = isVerifyFirstLogin == 'true';

        if (!hasSeenIntro) {
          router.replace("/(auth)/start");
        } else {
          if (!isLogged) {
            router.replace("/(auth)/login");
          } else {
            router.replace("/(auth)/quick-login");
          }
        }
      } catch (error) {
        console.error('Error checking status:', error);
        router.replace('/(auth)/start');
      } finally {
        setIsChecking(false);
      }
    };

    checkStatusAndNavigate();
  }, [checkForOtaUpdates, router]);

  if (isChecking) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F5F5F7' }}>
        <ActivityIndicator size="large" color="#0066FF" />
      </View>
    );
  }

  return null;
}
