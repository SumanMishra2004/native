/**
 * NATIVE ANDROID CONFIGURATION PATCHES
 * =====================================
 * 
 * After running `npx react-native init`, apply these changes to the
 * generated Android project files.
 * 
 * ─── 1. android/build.gradle ────────────────────────────────────────────────
 * 
 * Inside the `allprojects { repositories { ... } }` block, ADD:
 * 
 *   maven { url 'https://maven.mappls.com/repository/mappls/' }
 * 
 * 
 * ─── 2. android/app/build.gradle ────────────────────────────────────────────
 * 
 * At the TOP of the file (before `apply plugin:`), ADD:
 * 
 *   apply from: project(':react-native-config').projectDir.getPath() + "/dotenv.gradle"
 * 
 * Inside `android { defaultConfig { ... } }`, ADD:
 * 
 *   resValue "string", "build_config_package", "com.navionboard"
 *   minSdkVersion 23
 *   compileSdkVersion 34
 *   targetSdkVersion 34
 * 
 * Inside `android { compileOptions { ... } }`, ENSURE:
 * 
 *   sourceCompatibility JavaVersion.VERSION_17
 *   targetCompatibility JavaVersion.VERSION_17
 * 
 * 
 * ─── 3. android/app/src/main/AndroidManifest.xml ────────────────────────────
 * 
 * ADD these permissions before <application>:
 * 
 *   <uses-permission android:name="android.permission.INTERNET" />
 *   <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
 *   <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
 *   <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
 * 
 * Inside <application>, ADD:
 * 
 *   <meta-data
 *     android:name="com.mappls.sdk.MAP_SDK_KEY"
 *     android:value="@string/MAPPLS_MAP_SDK_KEY" />
 * 
 * 
 * ─── 4. android/app/ ────────────────────────────────────────────────────────
 * 
 * TODO: Download and place from Mappls Dashboard:
 *   - <appId>.a.olf
 *   - <appId>.a.conf
 * 
 * 
 * ─── 5. react-native-permissions setup ──────────────────────────────────────
 * 
 * In android/app/build.gradle, inside dependencies { ... }, ADD:
 * 
 *   implementation project(':react-native-permissions')
 * 
 * In android/app/src/main/AndroidManifest.xml, the location permissions
 * above also serve as the permission declarations needed by react-native-permissions.
 */
