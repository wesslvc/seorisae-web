#!/usr/bin/env bash
# Preen PDF (by Seorisae) — macOS Beta One-Line Installer
# Source: https://github.com/wesslvc/seorisae-web
set -euo pipefail

VERSION="v0.4.5-beta"
DMG_NAME="Preen-PDF-0.4.5.dmg"
DMG_URL="https://github.com/wesslvc/seorisae-web/releases/download/${VERSION}/${DMG_NAME}"
EXPECTED_SHA256="0735399b515fa47fccd0d2d439c3aaf285dc89e272fd803a652de36ed294c535"
APP_NAME="Preen PDF.app"

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "오류: Preen PDF는 macOS 전용 앱입니다."
  exit 1
fi

TMP_DIR="$(mktemp -d /tmp/preen-install.XXXXXX)"
DMG_PATH="${TMP_DIR}/${DMG_NAME}"
MOUNT_POINT="${TMP_DIR}/mnt"

cleanup() {
  hdiutil detach "$MOUNT_POINT" -quiet 2>/dev/null || true
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

echo ""
echo "  Preen PDF ${VERSION} 설치를 시작합니다 (Seorisae)"
echo "  ──────────────────────────────────────────────"

echo "  [1/4] ${DMG_NAME} 다운로드 중..."
curl -fL --progress-bar "$DMG_URL" -o "$DMG_PATH"

echo "  [2/4] 파일 무결성(SHA-256) 확인 중..."
ACTUAL_SHA256="$(shasum -a 256 "$DMG_PATH" | awk '{print $1}')"
if [[ "$ACTUAL_SHA256" != "$EXPECTED_SHA256" ]]; then
  echo "오류: 체크섬이 일치하지 않습니다. 설치를 중단합니다."
  exit 1
fi

echo "  [3/4] 응용 프로그램 폴더에 설치 중..."
mkdir -p "$MOUNT_POINT"
hdiutil attach "$DMG_PATH" -mountpoint "$MOUNT_POINT" -nobrowse -quiet

TARGET_DIR="/Applications"
if [[ ! -w "$TARGET_DIR" ]]; then
  TARGET_DIR="${HOME}/Applications"
  mkdir -p "$TARGET_DIR"
fi

TARGET_APP="${TARGET_DIR}/${APP_NAME}"
rm -rf "$TARGET_APP"
ditto "${MOUNT_POINT}/${APP_NAME}" "$TARGET_APP"
xattr -cr "$TARGET_APP"

echo "  [4/4] 설치 완료! Preen PDF를 실행합니다..."
open "$TARGET_APP"
echo ""
echo "  ✓ 완료: ${TARGET_APP}"
echo ""
