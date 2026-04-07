#!/bin/bash
set -e
cd /Users/fatihakyildiz/Projeler/AppQitap
RESD=android/app/src/main/res
LOGO=/Users/fatihakyildiz/.gemini/antigravity/brain/10a9b5cf-eed1-4264-8d94-787b319b9c8e/media__1775402278309.jpg

cp $LOGO src/assets/logo.jpg
sips -z 48 48 $LOGO --out $RESD/mipmap-mdpi/ic_launcher.png
sips -z 48 48 $LOGO --out $RESD/mipmap-mdpi/ic_launcher_round.png
sips -z 72 72 $LOGO --out $RESD/mipmap-hdpi/ic_launcher.png
sips -z 72 72 $LOGO --out $RESD/mipmap-hdpi/ic_launcher_round.png
sips -z 96 96 $LOGO --out $RESD/mipmap-xhdpi/ic_launcher.png
sips -z 96 96 $LOGO --out $RESD/mipmap-xhdpi/ic_launcher_round.png
sips -z 144 144 $LOGO --out $RESD/mipmap-xxhdpi/ic_launcher.png
sips -z 144 144 $LOGO --out $RESD/mipmap-xxhdpi/ic_launcher_round.png
sips -z 192 192 $LOGO --out $RESD/mipmap-xxxhdpi/ic_launcher.png
sips -z 192 192 $LOGO --out $RESD/mipmap-xxxhdpi/ic_launcher_round.png

echo "Icons generated using sips"

mkdir -p android/app/src/main/assets
./node_modules/.bin/react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res
echo "React Native bundle complete"

cd android
./gradlew clean assembleDebug
echo "APK Build complete"
