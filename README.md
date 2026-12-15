# Mampf

Kalorien zählen in Sekunden. iPhone- und Android-App mit Expo.

## Aufbau
- `assets/www/index.html`: die komplette App-Oberfläche (aus dem Prototyp).
- `assets/www/foods*.mdb`: Lebensmittel-Datenbank (JSON, Schweizer Nährwertdatenbank + Open Food Facts).
- `App.tsx`: native Hülle (WebView), Datensicherung, später Abos, Kamera, Konten.

## Bauen
Die App wird in der Expo-Cloud gebaut (kein Mac nötig): GitHub → Actions → „iOS → TestFlight“.

## KI-Server
`supabase/functions/ai` leitet Anfragen an Claude (Haiku 5.5) weiter. Der Anthropic-Schlüssel liegt nur als Supabase-Secret auf dem Server.
Die App bekommt nur die öffentliche Supabase-URL und den anon-Key (GitHub-Variablen `SUPABASE_URL`, `SUPABASE_ANON_KEY`).

## Konto und Sicherung
- Anmeldung per E-Mail-Code oder „Mit Apple anmelden“ (Supabase Auth).
- Alle Daten werden pro Schlüssel in der Tabelle `kv` gesichert (`supabase/migrations`), neuere Änderung gewinnt.
  Bei der ersten Anmeldung auf einem Gerät gewinnt das Konto.
- Konto löschen: Edge Function `delete-account`.

## Pro-Abo
RevenueCat (`src/purchases.ts`): Entitlement `pro`, Offering `default` mit `$rc_annual` (29,99 €, 7 Tage gratis) und `$rc_monthly` (3,99 €).
Käufe werden mit dem Mampf-Konto verknüpft (`Purchases.logIn(userId)`).
