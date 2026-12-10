import { versionCode, versionName } from "./app-version.json";

export default ({ config }: { config?: any } = {}) => {
  const buildDate = (() => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = now.getFullYear();
    return `${day}/${month}/${year}`;
  })();

  const isDevSimulator = process.env.EAS_BUILD_PROFILE === "dev-simulator";
  const runtimeVersion = process.env.OTA_RUNTIME_VERSION || {
    policy: "nativeVersion",
  };
  const otaPriority =
    process.env.OTA_PRIORITY?.trim().toLowerCase() === "force"
      ? "force"
      : "normal";

  return {
    ...config,
    expo: {
      ...config?.expo,
      platforms: ["ios", "android"],
      name: "W4S Mobile",
      slug: "w4s",
      scheme: "w4s",
      version: versionName,
      runtimeVersion,
      description:
        "W4S Mobile is a personal finance management application that helps you track, control, and optimize your personal cash flow, budgets, and daily expenses in a single platform.",
      orientation: "portrait",
      icon: "./assets/logo/W4S_Icon.png",
      userInterfaceStyle: "automatic",
      updates: {
        enabled: true,
        fallbackToCacheTimeout: 0,
        url: "https://u.expo.dev/da4b2865-9a79-4658-8321-1cf84cef3b33",
      },
      splash: {
        image: "./assets/logo/W4S_Light.png",
        resizeMode: "cover",
        backgroundColor: "#0059df",
      },
      ios: {
        supportsTablet: true,
        googleServicesFile: "./config/GoogleService-Info.plist",
        icon: "./assets/logo/W4S_Dark.png",
        deploymentTarget: "16.0",
        infoPlist: {
          FirebaseAppDelegateProxyEnabled: true,
          UIBackgroundModes: ["remote-notification"],
          ITSAppUsesNonExemptEncryption: false,
          CFBundleDisplayName: "W4S Mobile",
          CFBundleShortVersionString: versionName,
          CFBundleVersion: `${versionCode}`,
          CFBundleKeywords: ["tài chính cá nhân", "quản lý chi tiêu", "personal finance", "expense tracker"],
          CFBundleCategory: "Finance",
          NSCameraUsageDescription:
            "W4S Mobile uses the camera to capture photos of receipts and invoices to record personal expenses.",
          NSPhotoLibraryUsageDescription:
            "W4S Mobile needs access to your photos to upload your profile picture and attach receipt images to transactions.",
          NSLocationWhenInUseUsageDescription:
            "W4S Mobile uses your location to tag transaction locations and show nearby places on the map.",
          NSContactsUsageDescription:
            "W4S Mobile needs access to your contacts to select transaction participants.",
          ...(isDevSimulator
            ? {
                NSAppTransportSecurity: {
                  NSAllowsArbitraryLoads: true,
                },
              }
            : {}),
        },
        runtimeVersion,
        bundleIdentifier: "com.w4s.wealth4s.production",
        buildNumber: versionCode.toString(),
        entitlements: {
          "aps-environment": "development",
        },
      },
      android: {
        icon: "./assets/logo/W4S_Icon.png",
        adaptiveIcon: {
          foregroundImage: "./assets/logo/app-icon-adaptive-android.png",
          backgroundColor: "#FFFFFF",
        },
        edgeToEdgeEnabled: true,
        permissions: [
          "INTERNET",
          "NOTIFICATIONS",
          "VIBRATE",
          "WAKE_LOCK",
          "POST_NOTIFICATIONS",
          "SCHEDULE_EXACT_ALARM",
          "CAMERA",
          "ACCESS_COARSE_LOCATION",
          "ACCESS_FINE_LOCATION",
          "READ_CONTACTS",
        ],
        blockedPermissions: [
          "android.permission.READ_EXTERNAL_STORAGE",
          "android.permission.READ_MEDIA_IMAGES",
          "android.permission.READ_MEDIA_VIDEO",
          "android.permission.READ_MEDIA_AUDIO",
        ],
        package: "com.w4s.wealth4s.production",
        googleServicesFile: "./config/google-services.json",
        config: {
          googleMaps: {
            apiKey: "AIzaSyBTcOHf5TBFbPd6jqnz_bBZCG89dcwCB9U",
          },
        },
        runtimeVersion,
        useNextNotificationsApi: true,
        versionCode: versionCode,
      },
      plugins: [
        [
          "expo-notifications",
          {
            icon: "./assets/logo/W4S_Icon.png",
            // "sounds": ["./assets/sounds/emi.wav"],
            enableBackgroundRemoteNotifications: true,
          },
        ],
        "@react-native-firebase/app",
        "expo-asset",
        "expo-dev-client",
        "expo-secure-store",
        "expo-font",
        "expo-localization",
        "expo-sqlite",
        [
          "@react-native-firebase/messaging",
          {
            ios: {
              useFrameworks: "static",
            },
          },
        ],
        [
          "expo-build-properties",
          {
            ios: {
              useFrameworks: "static",
              deploymentTarget: "16.0",
              forceStaticLinking: ["RNFBApp", "RNFBMessaging"],
              extraPods: [
                {
                  name: "GoogleDataTransport",
                  version: "~> 10.0",
                  modular_headers: true,
                },
                {
                  name: "GoogleUtilities",
                  version: "~> 8.0",
                  modular_headers: true,
                },
              ],
            },
            android: {
              targetSdkVersion: 36,
              compileSdkVersion: 36,
              ndkVersion: "26.1.10909125",
              enableMinifyInReleaseBuilds: true,
              enableShrinkResourcesInReleaseBuilds: true,
              packagingOptions: {
                jniLibs: {
                  useLegacyPackaging: false,
                },
              },
              gradleProperties: {
                "android.bundle.enableUncompressedNativeLibs": "true",
                "android.useAndroidX": "true",
                "android.enableJetifier": "true",
              },
            },
          },
        ],
        [
          "expo-splash-screen",
          {
            backgroundColor: "#0059df",
            android: {
              image: "./assets/logo/W4S_Light.png",
              imageResizeMode: "contain",
              imageWidth: 120,
            },
          },
        ],
        [
          "react-native-vision-camera",
          {
            cameraPermissionText:
              "W4S Mobile uses the camera to capture photos of receipts and invoices to record personal expenses.",
            enableMicrophonePermission: false,
          },
        ],
        [
          "expo-location",
          {
            locationAlwaysAndWhenInUsePermission:
              "W4S Mobile uses your location to tag transaction locations and show nearby places on the map.",
            locationWhenInUsePermission:
              "W4S Mobile uses your location to tag transaction locations and show nearby places on the map.",
          },
        ],
        [
          "expo-image-picker",
          {
            photosPermission:
              "W4S Mobile needs access to your photos to attach images to transactions.",
          },
        ],
        "expo-contacts",
        [
          "expo-speech-recognition",
          {
            microphonePermission:
              "W4S Mobile cần quyền microphone để nhận lệnh tạo giao dịch bằng giọng nói.",
            speechRecognitionPermission:
              "W4S Mobile cần quyền nhận dạng giọng nói để tạo giao dịch nhanh.",
            androidSpeechServicePackages: [
              "com.google.android.googlequicksearchbox",
            ],
          },
        ],
        "expo-web-browser",
      ],
      extra: {
        eas: {
          projectId: "da4b2865-9a79-4658-8321-1cf84cef3b33",
        },
        updateDate: buildDate,
        storeLinks: {
          ios: "https://apps.apple.com/us/app/wealth4s/id1673334414",
          android:
            "https://play.google.com/store/apps/details?id=com.w4s.wealth4s.production&pcampaignid=web_share",
          huawei: "https://appgallery.huawei.com/#/app/C107689543",
        },
        otaPriority,
      },
    },
  };
};
