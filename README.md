# Build app apk

- Add prefix npx and try again if below command not working

```sh
eas build -p android --profile preview 
eas build --profile development --platform android 
eas build --profile production  --platform android 

eas build -p ios --profile preview
eas build --profile development --platform ios 
eas build --profile production  --platform ios 

```
# Bump Version

```sh
npx ts-node -r tsconfig-paths/register --project tsconfig.scripts.json ./scripts/bumpVersion.ts
```

# Update OTA (Do NOT bump version)

```sh
# Normal OTA (all matching runtimeVersion)
eas update --branch production --message "Update"

# Multi-version OTA (target a specific runtimeVersion, e.g. 1.0.8(10008))
# Windows (PowerShell)
$env:OTA_RUNTIME_VERSION="1.0.8(10008)"; eas update --branch production --message "Fix bug v1.0.8"; Remove-Item Env:OTA_RUNTIME_VERSION
# Linux / macOS
OTA_RUNTIME_VERSION="1.0.8(10008)" eas update --branch production --message "Fix bug v1.0.8"

# Force OTA
# Windows (PowerShell)
$env:OTA_PRIORITY="force"; eas update --branch production --message "Force Update"; Remove-Item Env:OTA_PRIORITY
# Force OTA for a specific runtimeVersion (PowerShell)
$env:OTA_PRIORITY="force"; $env:OTA_RUNTIME_VERSION="1.0.8(10008)"; eas update --branch production --message "Force Update v1.0.8"; Remove-Item Env:OTA_PRIORITY, Env:OTA_RUNTIME_VERSION
# Linux / macOS
OTA_PRIORITY=force eas update --branch production --message "Force Update"
OTA_PRIORITY=force OTA_RUNTIME_VERSION="1.0.8(10008)" eas update --branch production --message "Force Update v1.0.8"
```

# Start app expo

```sh
npx expo start
npx expo start --dev-client
```

# Install eas-cli

```sh
npm install --global eas-cli
```
