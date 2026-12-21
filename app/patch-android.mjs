// Run inside app/ after `npx cap add android`: version, release signing, orientation, billing, fullscreen.
// Settings come from xuong.json; VERSION_CODE, VERSION_NAME and ANDROID_KEYSTORE_* come from the environment.
import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync('xuong.json', 'utf8'));
const gradle = 'android/app/build.gradle';
const manifest = 'android/app/src/main/AndroidManifest.xml';
const code = process.env.VERSION_CODE || '1', name = process.env.VERSION_NAME || '1.0.0';

let s = fs.readFileSync(gradle, 'utf8');
if (!/versionCode\s+\d+/.test(s) || !/versionName\s+"[^"]*"/.test(s)) throw new Error('Could not find versionCode / versionName in build.gradle');
s = s.replace(/versionCode\s+\d+/, `versionCode ${code}`).replace(/versionName\s+"[^"]*"/, `versionName "${name}"`);

if (process.env.ANDROID_KEYSTORE_PATH) {
  const signing = `
    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword (System.getenv("ANDROID_KEY_PASSWORD") ?: System.getenv("ANDROID_KEYSTORE_PASSWORD"))
            storeType "pkcs12"
        }
    }
`;
  if (!/buildTypes\s*\{/.test(s)) throw new Error('Could not find buildTypes in build.gradle');
  s = s.replace(/(\n\s*)buildTypes\s*\{/, `${signing}$1buildTypes {`);
  s = s.replace(/(buildTypes\s*\{\s*release\s*\{)/, `$1\n            signingConfig signingConfigs.release`);
  if (!s.includes('signingConfig signingConfigs.release')) throw new Error('Could not attach the signing config to the release build type');
  console.log('Release signing configured.');
}
fs.writeFileSync(gradle, s);

let m = fs.readFileSync(manifest, 'utf8');
if (cfg.iap && !m.includes('com.android.vending.BILLING')) {
  m = m.replace(/<manifest([^>]*)>/, '<manifest$1>\n    <uses-permission android:name="com.android.vending.BILLING" />');
  if (!m.includes('com.android.vending.BILLING')) throw new Error('Could not add the BILLING permission');
}
// Plugin quảng cáo làm app văng ngay khi mở nếu thiếu mã ứng dụng AdMob
if (cfg.admobAppId && !m.includes('com.google.android.gms.ads.APPLICATION_ID')) {
  m = m.replace(/<application\b[^>]*>/, tag => `${tag}
        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${cfg.admobAppId}" />`);
  if (!m.includes('com.google.android.gms.ads.APPLICATION_ID')) throw new Error('Could not add the AdMob application ID');
}
if (cfg.orientation === 'portrait' || cfg.orientation === 'landscape') {
  if (!/android:screenOrientation=/.test(m)) {
    if (!/<activity\b/.test(m)) throw new Error('Could not find <activity> in AndroidManifest.xml');
    m = m.replace(/<activity\b/, `<activity\n            android:screenOrientation="${cfg.orientation}"`);
  }
}
fs.writeFileSync(manifest, m);

if (cfg.fullscreen) {
  const dir = 'android/app/src/main/java/' + cfg.appId.replaceAll('.', '/');
  if (!fs.existsSync(dir)) throw new Error('Could not find ' + dir);
  fs.writeFileSync(dir + '/MainActivity.java', `package ${cfg.appId};

import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        goFullscreen();
    }

    private void goFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) goFullscreen();
    }
}
`);
}
console.log(`Android ${name} (${code}), orientation ${cfg.orientation}, iap ${cfg.iap}, fullscreen ${cfg.fullscreen}`);
