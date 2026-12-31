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
RevenueCat (`src/purchases.ts`): Entitlement `mampf_pro`, Offering `default` mit `$rc_annual` (34,99 €, 7 Tage gratis), `$rc_monthly` (3,99 €) und `family_annual` (Familie, 59,99 €; nur hier die Apple-Familienfreigabe einschalten).
Käufe werden mit dem Mampf-Konto verknüpft (`Purchases.logIn(userId)`).

## Freunde-Challenges
Geteilte Daten in der Tabelle `shared` (Challenges, Fortschritt, Fehlermeldungen). Jeder schreibt nur sein eigenes Dokument.
Einladen per Teilen-Menü mit 6-stelligem Code. Pro-Belohnungen für Einladungen gibt es in der App bewusst nicht
(App-Store-Regel 3.1.1: Pro nur über In-App-Kauf).

## Einrichtung (einmalig)
1. Supabase-Projekt (Region Frankfurt) anlegen, `supabase db push` und `supabase functions deploy ai delete-account`.
2. `supabase secrets set ANTHROPIC_API_KEY=...`
3. Auth: E-Mail-OTP aktivieren (E-Mail-Vorlage mit `{{ .Token }}`), Apple-Anbieter mit Bundle-ID `de.mampfapp.mampf`.
4. RevenueCat: App anlegen, Entitlement `mampf_pro`, Offering `default`.
5. GitHub-Variablen `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `RC_IOS_KEY` und Secrets (siehe Workflow) eintragen.

## Aufs iPhone ohne TestFlight (kostenlose Apple-ID)

`./scripts/iphone-ohne-testflight.sh` baut eine Variante ohne „Mit Apple anmelden“ (Bundle-ID `de.mampfapp.mampf.test`) und installiert sie per Kabel. Mit der kostenlosen Apple-ID läuft die App 7 Tage, danach das Skript erneut starten.

## Öffentliche Seiten
Hilfe, Impressum, Datenschutz und Nutzungsbedingungen liegen in `site/` und gehen über `.github/workflows/seiten.yml` auf GitHub Pages online. Name und Anschrift stehen nur in den GitHub-Variablen `IMPRESSUM_*`.
