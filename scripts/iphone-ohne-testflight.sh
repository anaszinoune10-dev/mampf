#!/bin/bash
# Mampf direkt per Kabel aufs iPhone, mit kostenloser Apple-ID (ohne TestFlight).
# Voraussetzungen: Mac mit Xcode (App Store), Apple-ID in Xcode angemeldet, iPhone per Kabel, Entwicklermodus an.
set -e
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "Node.js fehlt: https://nodejs.org (LTS) installieren"; exit 1; }
command -v pod >/dev/null || { echo "Installiere CocoaPods …"; brew install cocoapods 2>/dev/null || sudo gem install cocoapods; }
# Vorhandene Einträge (z. B. Supabase-Adresse und anon-Key) bleiben erhalten.
touch .env.local
grep -q "^EXPO_PUBLIC_NO_APPLE=1" .env.local || echo "EXPO_PUBLIC_NO_APPLE=1" >> .env.local
npm install
npx expo prebuild -p ios --clean
npx expo run:ios --device --configuration Release
