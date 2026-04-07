şi@echo off
echo ==============================================
echo 1/2: JavaScript dosyalari APK icine gomuluyor...
echo ==============================================
call npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android\app\src\main\assets\index.android.bundle --assets-dest android\app\src\main\res

echo ==============================================
echo 2/2: Yeni APK derleniyor...
echo ==============================================
cd android
call gradlew assembleDebug --no-daemon

echo ==============================================
echo ISLEM TAMAMLANDI!
echo C:\Andro\KitabligimApp\android\app\build\outputs\apk\debug\app-debug.apk
echo ==============================================
pause
