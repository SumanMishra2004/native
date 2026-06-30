/**
 * NATIVE iOS CONFIGURATION PATCHES
 * ==================================
 * 
 * After running `npx react-native init`, apply these changes to the
 * generated iOS project files.
 * 
 * ─── 1. ios/NaviOnboard/Info.plist ──────────────────────────────────────────
 * 
 * ADD these keys inside the root <dict>:
 * 
 *   <key>NSLocationWhenInUseUsageDescription</key>
 *   <string>NaviOnboard needs your location to show you on the map and provide navigation.</string>
 *   
 *   <key>NSLocationAlwaysUsageDescription</key>
 *   <string>NaviOnboard needs your location for turn-by-turn navigation.</string>
 *   
 *   <key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
 *   <string>NaviOnboard needs your location for turn-by-turn navigation.</string>
 * 
 * 
 * ─── 2. ios/Podfile ─────────────────────────────────────────────────────────
 * 
 * At the TOP, after `platform :ios`, ADD (minimum iOS 13):
 * 
 *   platform :ios, '13.0'
 * 
 * In the `post_install do |installer|` block, ADD:
 * 
 *   # react-native-reanimated
 *   react_native_post_install(installer, :mac_catalyst_enabled => false)
 *   __apply_Xcode_12_5_M1_post_install_workaround(installer)
 *   
 *   # Mappls SDK config
 *   installer.pods_project.targets.each do |target|
 *     target.build_configurations.each do |config|
 *       config.build_settings['SWIFT_VERSION'] = '5.0'
 *     end
 *   end
 * 
 * 
 * ─── 3. ios/NaviOnboard/ ─────────────────────────────────────────────────────
 * 
 * TODO: Download and place from Mappls Dashboard:
 *   - <appId>.i.olf
 *   - <appId>.i.conf
 * 
 * Then in Xcode:
 *   1. Right-click NaviOnboard group → "Add Files to NaviOnboard"
 *   2. Select both files, check "Copy items if needed"
 *   3. Check "Add to target: NaviOnboard"
 * 
 * 
 * ─── 4. react-native-permissions iOS setup ──────────────────────────────────
 * 
 * In ios/Podfile, inside the target 'NaviOnboard' do block, ADD:
 * 
 *   pod 'Permission-LocationWhenInUse', :path => "../node_modules/react-native-permissions/ios/LocationWhenInUse"
 * 
 * Then run: cd ios && pod install
 * 
 * 
 * ─── 5. Run pod install ──────────────────────────────────────────────────────
 * 
 *   cd ios && pod install && cd ..
 */
