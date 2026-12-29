#!/usr/bin/env bash
# Builds the Sahitya Niketan Admin Android APK using only the local Android SDK
# command-line tools (no Gradle required).
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_DIR="$(cd "$ROOT_DIR/.." && pwd)"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Library/Android/sdk}}"
BUILD_TOOLS_VERSION="${BUILD_TOOLS_VERSION:-35.0.1}"
BT="$SDK/build-tools/$BUILD_TOOLS_VERSION"
PLATFORM_JAR="$SDK/platforms/android-35/android.jar"
SRC="$ROOT_DIR/app/src/main"
OUT="$ROOT_DIR/build"
APK_OUT="$REPO_DIR/sahitya-niketan-admin.apk"
KEYSTORE="$ROOT_DIR/sahitya-admin.keystore"
KS_PASS="sahityaniketan"
KEY_ALIAS="sahitya-admin"

for tool in aapt2 d8 zipalign apksigner; do
  if [ ! -x "$BT/$tool" ]; then
    echo "Missing $BT/$tool. Set ANDROID_HOME or BUILD_TOOLS_VERSION." >&2
    exit 1
  fi
done
if [ ! -f "$PLATFORM_JAR" ]; then
  echo "Missing $PLATFORM_JAR" >&2
  exit 1
fi

rm -rf "$OUT"
mkdir -p "$OUT/res-compiled" "$OUT/gen" "$OUT/classes" "$OUT/dex"

echo "→ Compiling resources…"
"$BT/aapt2" compile --dir "$SRC/res" -o "$OUT/res-compiled/res.zip"

echo "→ Linking resources and manifest…"
"$BT/aapt2" link \
  -o "$OUT/app-unsigned.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$SRC/AndroidManifest.xml" \
  --java "$OUT/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 35 \
  --version-code 1 \
  --version-name "1.0" \
  --auto-add-overlay \
  "$OUT/res-compiled/res.zip"

echo "→ Compiling Java…"
javac --release 11 \
  -cp "$PLATFORM_JAR" \
  -d "$OUT/classes" \
  $(find "$OUT/gen" "$SRC/java" -name '*.java')

echo "→ Dexing…"
"$BT/d8" \
  --lib "$PLATFORM_JAR" \
  --min-api 24 \
  --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

(cd "$OUT/dex" && zip -q "$OUT/app-unsigned.apk" classes.dex)

echo "→ Aligning…"
"$BT/zipalign" -f 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"

if [ ! -f "$KEYSTORE" ]; then
  echo "→ Creating release keystore…"
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass "$KS_PASS" \
    -keypass "$KS_PASS" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Sahitya Niketan Library, OU=Admin, O=Sahitya Niketan, L=Ambajogai, ST=Maharashtra, C=IN" \
    >/dev/null 2>&1
fi

echo "→ Signing…"
"$BT/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KS_PASS" \
  --key-pass "pass:$KS_PASS" \
  --out "$APK_OUT" \
  "$OUT/app-aligned.apk"

"$BT/apksigner" verify --print-certs "$APK_OUT" | head -5
echo "✅ APK built: $APK_OUT"
