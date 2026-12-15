# Mampf

Kalorien zählen in Sekunden. iPhone- und Android-App mit Expo.

## Aufbau
- `assets/www/index.html`: die komplette App-Oberfläche (aus dem Prototyp).
- `assets/www/foods*.mdb`: Lebensmittel-Datenbank (JSON, Schweizer Nährwertdatenbank + Open Food Facts).
- `App.tsx`: native Hülle (WebView), Datensicherung, später Abos, Kamera, Konten.

## Bauen
Die App wird in der Expo-Cloud gebaut (kein Mac nötig): GitHub → Actions → „iOS → TestFlight“.
