import { OTAPriority, useOTA } from "@/hooks/useOTA";
import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { AppState, AppStateStatus } from "react-native";

export interface OTAContextType {
  isOtaUpdateAvailable: boolean;
  isOtaDownloading: boolean;
  isOtaUpdateReady: boolean;
  startOtaUpdate: () => Promise<void>;
  reloadOtaApp: () => Promise<void>;
  otaError: Error | null;
  otaPriority: OTAPriority;
  checkForOtaUpdates: () => Promise<{ isAvailable: boolean; priority: OTAPriority }>;
}

export const OTAContext = createContext<OTAContextType>({
  isOtaUpdateAvailable: false,
  isOtaDownloading: false,
  isOtaUpdateReady: false,
  startOtaUpdate: async () => {},
  reloadOtaApp: async () => {},
  otaError: null,
  otaPriority: "normal",
  checkForOtaUpdates: async () => ({ isAvailable: false, priority: "normal" as OTAPriority }),
});

export const OTAProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lastOtaCheckTimeRef = useRef<number | null>(null);

  const {
    isUpdateAvailable: isOtaUpdateAvailable,
    isDownloading: isOtaDownloading,
    isUpdateReady: isOtaUpdateReady,
    startUpdate: startOtaUpdate,
    reloadApp: reloadOtaApp,
    otaError,
    checkForUpdates: checkForOtaUpdates,
    priority: otaPriority,
  } = useOTA();

  useEffect(() => {
    const otaCheckInterval = 5 * 60 * 1000;
    let prevAppState: AppStateStatus = AppState.currentState;

    const tryOtaUpdateCheck = (force = false) => {
      const now = Date.now();
      const lastCheck = lastOtaCheckTimeRef.current;
      if (force || !lastCheck || now - lastCheck >= otaCheckInterval) {
        checkForOtaUpdates();
        lastOtaCheckTimeRef.current = now;
      }
    };

    tryOtaUpdateCheck();

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      const isReturningFromBackground =
        (prevAppState === "background" || prevAppState === "inactive") &&
        nextAppState === "active";
      prevAppState = nextAppState;

      if (isReturningFromBackground) {
        tryOtaUpdateCheck(true);
      }
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    const intervalId = setInterval(() => {
      if (AppState.currentState === "active") {
        tryOtaUpdateCheck();
      }
    }, otaCheckInterval);

    return () => {
      subscription.remove();
      clearInterval(intervalId);
    };
  }, [checkForOtaUpdates]);

  const value = useMemo<OTAContextType>(
    () => ({
      isOtaUpdateAvailable,
      isOtaDownloading,
      isOtaUpdateReady,
      startOtaUpdate,
      reloadOtaApp,
      otaError,
      otaPriority,
      checkForOtaUpdates,
    }),
    [
      isOtaUpdateAvailable,
      isOtaDownloading,
      isOtaUpdateReady,
      startOtaUpdate,
      reloadOtaApp,
      otaError,
      otaPriority,
      checkForOtaUpdates,
    ]
  );

  return <OTAContext.Provider value={value}>{children}</OTAContext.Provider>;
};

export const useOTAContext = () => {
  const context = useContext(OTAContext);
  if (!context) {
    throw new Error("useOTAContext must be used within an OTAProvider");
  }
  return context;
};
