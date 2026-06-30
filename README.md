# NaviOnboard 🧭

A complete React Native application demonstrating onboarding, maps, and navigation using the **Mappls (MapmyIndia) SDK**. Built with TypeScript, React Navigation, and Zustand.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Onboarding Flow** | Welcome → 3-slide Animated Carousel → Location Permissions |
| **Persistent State** | `hasOnboarded` persisted in AsyncStorage — skip on returning visits |
| **Maps** | Mappls MapView with user location marker, destination marker, and route polyline |
| **Smart Search** | Debounced Mappls Autosuggest with dropdown, recent searches, and empty states |
| **Navigation** | Mappls Directions API → polyline + turn-by-turn step-by-step instructions |
| **Offline Mode** | Cached routes/searches/map region + offline banner |
| **Error Handling** | ErrorBoundary, Toast/snackbar, skeleton loaders, empty states |
| **State Management** | 4 Zustand stores (location, search, route, app) |
| **Mock Fallback** | All API calls have mock data fallback — app is reviewable without real keys |

---

## 🗂️ Project Structure

```
NaviOnboard/
├── src/
│   ├── components/
│   │   ├── ErrorBoundary/       # Class-based error boundary
│   │   ├── Toast/               # Animated snackbar (error/success/info/warning)
│   │   ├── SkeletonLoader/      # Shimmer loading skeletons
│   │   ├── EmptyState/          # Empty list / error illustrations
│   │   ├── OfflineBadge/        # Offline mode banner
│   │   ├── PaginationDots/      # Animated carousel dots
│   │   ├── SearchBar/           # Debounced Mappls search with dropdown
│   │   ├── RecentSearches/      # Horizontal scrollable recent search chips
│   │   └── RouteInfoCard/       # Bottom sheet route summary + Start Navigation
│   ├── screens/
│   │   ├── WelcomeScreen/       # Animated logo + "Get Started"
│   │   ├── OnboardingCarousel/  # 3-slide swipeable onboarding
│   │   ├── PermissionsScreen/   # Location permission request with state machine
│   │   ├── MapScreen/           # Map + search + route
│   │   └── TurnByTurnScreen/    # Step-by-step navigation overlay
│   ├── navigation/
│   │   ├── types.ts             # Navigation param list types
│   │   ├── OnboardingStack.tsx  # Welcome → Carousel → Permissions
│   │   ├── AppStack.tsx         # Map → TurnByTurn
│   │   └── RootNavigator.tsx    # Conditional root: Onboarding or App
│   ├── store/
│   │   ├── useLocationStore.ts  # GPS coords + permission status
│   │   ├── useSearchStore.ts    # Query + results + recent searches
│   │   ├── useRouteStore.ts     # Destination + route + navigation status
│   │   └── useAppStore.ts       # hasOnboarded + isOffline
│   ├── services/
│   │   └── mapplsService.ts     # SDK init, OAuth2 token, search, directions
│   ├── hooks/
│   │   ├── useLocation.ts       # Permission request + GPS watching
│   │   ├── useDebounce.ts       # Generic debounce hook
│   │   └── useNetworkStatus.ts  # NetInfo subscription → app store
│   ├── types/
│   │   └── index.ts             # Global TypeScript interfaces
│   ├── constants/
│   │   └── index.ts             # Slides, colors, spacing, storage keys, API URLs
│   └── utils/
│       ├── storage.ts           # AsyncStorage typed helpers
│       ├── geo.ts               # Haversine, formatting, bounds, turn icons
│       └── network.ts           # NetInfo connectivity helpers
├── App.tsx                      # Entry point
├── .env                         # 🔐 API keys (gitignored)
├── .env.example                 # Template for .env
├── .eslintrc.js                 # Strict TypeScript ESLint config
└── .prettierrc                  # Prettier formatting config
```

---

## 🚀 Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18 |
| React Native CLI | Latest |
| JDK | 17 (for Android) |
| Android Studio + SDK | API 33+ |
| Xcode | 15+ (macOS only, for iOS) |
| CocoaPods | Latest (for iOS) |

---

## 📋 Setup Instructions

### 1. Clone & install dependencies

```bash
git clone <your-repo>
cd NaviOnboard
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your Mappls API credentials (get them from [Mappls Dashboard](https://about.mappls.com/api/signup)):

```
MAPPLS_MAP_SDK_KEY=<your_map_sdk_key>
MAPPLS_REST_API_KEY=<your_rest_api_key>
MAPPLS_ATLAS_CLIENT_ID=<your_atlas_client_id>
MAPPLS_ATLAS_CLIENT_SECRET=<your_atlas_client_secret>
```

### 3. Configure Mappls SDK (Critical Step)

The Mappls SDK requires app-specific configuration files that must be downloaded from the [Mappls Dashboard](https://about.mappls.com/api/signup):

#### Android
1. Go to Mappls Dashboard → Your App → Download Config
2. Place `<appId>.a.olf` and `<appId>.a.conf` in `android/app/`
3. Add to `android/build.gradle` under `allprojects > repositories`:
   ```gradle
   maven { url 'https://maven.mappls.com/repository/mappls/' }
   ```
4. Add to top of `android/app/build.gradle`:
   ```gradle
   apply from: project(':react-native-config').projectDir.getPath() + "/dotenv.gradle"
   ```

#### iOS
1. Go to Mappls Dashboard → Your App → Download Config
2. Place `<appId>.i.olf` and `<appId>.i.conf` in `ios/NaviOnboard/`
3. Add them to your Xcode project target (drag into Xcode, check "Copy items if needed")
4. Run:
   ```bash
   cd ios && pod install && cd ..
   ```

### 4. Android Manifest Permissions

Ensure `android/app/src/main/AndroidManifest.xml` contains:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

### 5. iOS Info.plist

Ensure `ios/NaviOnboard/Info.plist` contains:
```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>NaviOnboard needs your location to show you on the map and provide navigation.</string>
<key>NSLocationAlwaysUsageDescription</key>
<string>NaviOnboard needs your location for turn-by-turn navigation.</string>
```

### 6. react-native-reanimated setup

In `babel.config.js`, add the Reanimated plugin:
```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-reanimated/plugin'],
};
```

---

## 🏃 Running the App

### Android
```bash
npm run android
# or
npx react-native run-android
```

### iOS (macOS only)
```bash
cd ios && pod install && cd ..
npm run ios
# or
npx react-native run-ios
```

---

## 🎭 Mock Data Fallback

**The app is fully functional for UI review without real Mappls API keys.**

When `MAPPLS_ATLAS_CLIENT_ID` is not configured (or still set to `YOUR_...`), the app uses mock data:

- **Search**: Returns 5 real Delhi landmarks (India Gate, Connaught Place, etc.)
- **Directions**: Returns a realistic multi-step mock route with distance/duration
- **Map**: Shows a styled stub view with coordinates and route status

All mock fallbacks are clearly marked with `// MOCK FALLBACK` and `// TODO:` comments in `src/services/mapplsService.ts`.

---

## 🔌 Enabling Real Mappls MapView

Once you have SDK credentials and config files set up, update `MapScreen/index.tsx`:

1. Find the `StubMapView` component
2. Follow the `TODO:` comment inside it to replace with the real `MapplsGL.MapView` implementation
3. Rebuild the app

The complete `MapplsGL.MapView` code (with camera, markers, polyline, and layers) is already written in the comment block.

---

## 🏗️ Architecture

```
App.tsx
  └── ErrorBoundary
      └── GestureHandlerRootView
          └── SafeAreaProvider
              └── RootNavigator
                  ├── OnboardingStack (first launch)
                  │   ├── WelcomeScreen
                  │   ├── OnboardingCarousel
                  │   └── PermissionsScreen → sets hasOnboarded
                  └── AppStack (returning users)
                      ├── MapScreen
                      └── TurnByTurnScreen
```

**State flow:**
- `useAppStore.hasOnboarded` → controls which stack is shown
- `useLocationStore.currentLocation` → drives map camera + route origin
- `useSearchStore.selectedPlace` → triggers route fetch in MapScreen
- `useRouteStore.routeData` → renders RouteInfoCard + TurnByTurn steps

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `mappls-map-react-native` | Mappls Maps SDK |
| `@react-navigation/native-stack` | Screen navigation |
| `zustand` | Lightweight state management |
| `react-native-permissions` | Runtime permission requests |
| `@react-native-async-storage/async-storage` | Persistent storage |
| `react-native-reanimated` | Smooth animations |
| `react-native-config` | Build-time environment variables |
| `@react-native-community/netinfo` | Network connectivity detection |

---

## 🔑 API Keys Security

- `.env` is **gitignored** by default — never commit real credentials
- `react-native-config` injects keys at build time
- Note: Mobile binaries can be reverse-engineered. For production, consider proxying API calls through your own backend

---

## 📝 License

MIT — see LICENSE file.

---

*Built with ❤️ using Mappls (MapmyIndia) SDK*
