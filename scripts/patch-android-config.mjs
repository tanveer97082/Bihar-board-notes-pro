#!/usr/bin/env node
/**
 * Safely and idempotently patches Capacitor's generated Android project
 * (AndroidManifest.xml, MainActivity.java, and android/app/build.gradle).
 * Every file operation checks fs.existsSync first so CI never crashes on path mismatches.
 */
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const androidDir = path.join(rootDir, 'android');
const manifestPath = path.join(androidDir, 'app/src/main/AndroidManifest.xml');
const buildGradlePath = path.join(androidDir, 'app/build.gradle');
const javaSourceRoot = path.join(androidDir, 'app/src/main/java');

function findFileRecursive(dir, targetFileName) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFileRecursive(fullPath, targetFileName);
      if (found) return found;
    } else if (entry.isFile() && entry.name === targetFileName) {
      return fullPath;
    }
  }
  return null;
}

function patchAndroidManifest() {
  if (!fs.existsSync(manifestPath)) {
    console.log('[patch-android] AndroidManifest.xml not found; skipping.');
    return;
  }

  let xml = fs.readFileSync(manifestPath, 'utf8');

  if (!xml.includes('android:usesCleartextTraffic=')) {
    xml = xml.replace(
      '<application',
      '<application\n        android:usesCleartextTraffic="true"\n        android:requestLegacyExternalStorage="true"'
    );
  }

  const permissions = [
    '<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
    '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
    '<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />',
  ];

  for (const perm of permissions) {
    const nameMatch = perm.match(/android:name="([^"]+)"/);
    if (nameMatch && !xml.includes(nameMatch[1]) && xml.includes('</manifest>')) {
      xml = xml.replace('</manifest>', `    ${perm}\n</manifest>`);
    }
  }

  fs.writeFileSync(manifestPath, xml, 'utf8');
  console.log('[patch-android] Patched AndroidManifest.xml successfully.');
}

function patchMainActivity() {
  const defaultJavaPath = path.join(
    javaSourceRoot,
    'com/bseb/revisionnotes/MainActivity.java'
  );
  const mainActivityPath = fs.existsSync(defaultJavaPath)
    ? defaultJavaPath
    : findFileRecursive(javaSourceRoot, 'MainActivity.java');

  if (!mainActivityPath || !fs.existsSync(mainActivityPath)) {
    console.log('[patch-android] MainActivity.java not found; skipping WebView settings patch.');
    return;
  }

  const existing = fs.readFileSync(mainActivityPath, 'utf8');
  if (existing.includes('setAllowFileAccess(true)')) {
    console.log('[patch-android] MainActivity.java already patched.');
    return;
  }

  const pkgMatch = existing.match(/^\s*package\s+([a-zA-Z0-9_.]+)\s*;/m);
  const packageName = pkgMatch ? pkgMatch[1] : 'com.bseb.revisionnotes';

  const enhancedJava = `package ${packageName};

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            WebSettings settings = webView.getSettings();
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(true);
            settings.setDomStorageEnabled(true);
            settings.setBuiltInZoomControls(false);
        }
    }
}
`;

  fs.writeFileSync(mainActivityPath, enhancedJava, 'utf8');
  console.log(`[patch-android] Enhanced ${path.relative(rootDir, mainActivityPath)} successfully.`);
}

function patchBuildGradleForSigning() {
  if (!fs.existsSync(buildGradlePath)) {
    console.log('[patch-android] android/app/build.gradle not found; skipping signing config.');
    return;
  }

  const keystoreFile = process.env.ANDROID_KEYSTORE_PATH;
  const storePassword = process.env.ANDROID_KEYSTORE_PASSWORD;
  const keyAlias = process.env.ANDROID_KEY_ALIAS;
  const keyPassword = process.env.ANDROID_KEY_PASSWORD;

  if (
    !keystoreFile ||
    !fs.existsSync(keystoreFile) ||
    !storePassword ||
    !keyAlias ||
    !keyPassword
  ) {
    console.log('[patch-android] Release keystore not present; keeping default Gradle signing.');
    return;
  }

  let gradle = fs.readFileSync(buildGradlePath, 'utf8');
  if (gradle.includes('signingConfigs {')) {
    console.log('[patch-android] signingConfigs already present in build.gradle.');
    return;
  }

  if (!gradle.includes('buildTypes {')) {
    console.log('[patch-android] buildTypes block not found in build.gradle; skipping signing injection.');
    return;
  }

  const signingBlock = `    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }
    buildTypes {`;

  gradle = gradle.replace('    buildTypes {', signingBlock);
  gradle = gradle.replace(
    /release\s*\{/,
    'release {\n            signingConfig signingConfigs.release'
  );

  fs.writeFileSync(buildGradlePath, gradle, 'utf8');
  console.log('[patch-android] Configured release signing in android/app/build.gradle.');
}

if (!fs.existsSync(androidDir)) {
  console.log('[patch-android] android/ directory does not exist yet; nothing to patch.');
  process.exit(0);
}

patchAndroidManifest();
patchMainActivity();
patchBuildGradleForSigning();
