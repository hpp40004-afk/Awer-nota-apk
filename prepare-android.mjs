import fs from 'node:fs';
import path from 'node:path';
​const root = process.cwd();
const wwwDir = path.join(root, 'www');
const manifestXmlPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
​// 1. Bersihkan & buat ulang folder www/
fs.rmSync(wwwDir, { recursive: true, force: true });
fs.mkdirSync(wwwDir, { recursive: true });
​// 2. Salin file aplikasi web ke www/
const filesToCopy = [
['nota-percetakan.html', 'index.html'],
['manifest.json', 'manifest.json'],
['sw.js', 'sw.js'],
['icon.svg', 'icon.svg']
];
​for (const [srcName, destName] of filesToCopy) {
const srcPath = path.join(root, srcName);
const destPath = path.join(wwwDir, destName);
if (fs.existsSync(srcPath)) {
fs.copyFileSync(srcPath, destPath);
console.log([prepare-android] Copied ${srcName} -> www/${destName});
} else {
console.warn([prepare-android] WARNING: ${srcName} not found.);
}
}
​// 3. Pastikan izin & queries WhatsApp / RawBT / Bluetooth ada di AndroidManifest.xml
if (fs.existsSync(manifestXmlPath)) {
let xml = fs.readFileSync(manifestXmlPath, 'utf8');
​const permissions = [
'<uses-permission android:name="android.permission.INTERNET" />',
'<uses-permission android:name="android.permission.BLUETOOTH" android:maxSdkVersion="30" />',
'<uses-permission android:name="android.permission.BLUETOOTH_ADMIN" android:maxSdkVersion="30" />',
'<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />',
'<uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />'
];
​for (const perm of permissions) {
const nameMatch = perm.match(/android:name="([^"]+)"/);
if (nameMatch && !xml.includes(nameMatch[1])) {
xml = xml.replace('<application', ${perm}\n    <application);
}
}
​const queriesBlock =  <queries> <package android:name="com.whatsapp" /> <package android:name="com.whatsapp.w4b" /> <package android:name="ru.a402d.rawbtprinter" /> <intent> <action android:name="android.intent.action.VIEW" /> <data android:scheme="rawbt" /> </intent> </queries>;
​if (!xml.includes('<queries>')) {
xml = xml.replace('</manifest>', ${queriesBlock}\n</manifest>);
}
​fs.writeFileSync(manifestXmlPath, xml, 'utf8');
console.log('[prepare-android] Updated AndroidManifest.xml with Bluetooth, WhatsApp, & RawBT queries.');
} else {
console.log('[prepare-android] android/ folder not generated yet; run "npx cap add android" first.');
}