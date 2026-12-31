import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Linking, Platform, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { prepareWww } from './src/www';
import { applyChange, getState, loadData } from './src/storage';
import { bridgeScript } from './src/bridge';
import { Scanner } from './src/Scanner';
import { PhotoCapture } from './src/PhotoCapture';
import { shareFile } from './src/share';
import { appleAiGenerate } from './modules/mampf-apple-ai';
import { nativeCall, onSpeech } from './modules/mampf-native';
import { AccountSheet } from './src/AccountSheet';
import { handleLoginUrl, supabase } from './src/supabase';
import { startSync, stopSync } from './src/sync';
import type { Session } from '@supabase/supabase-js';
import { buy, initPurchases, linkUser, manageSubscription, restore, type Plan, type ProState } from './src/purchases';
import { t } from './src/i18n';

SplashScreen.preventAutoHideAsync().catch(() => {});

const YELLOW = '#FFC72C';

export default function App() {
  const [dir, setDir] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Farbe unter der Seite (unterer Rand am iPhone): Creme, dunkel oder Gelb während der Begrüßung.
  const [bottom, setBottom] = useState('#ffb01f');
  useState(() => loadData()); // Daten einmalig beim Start aus der Datei laden
  const [webKey, setWebKey] = useState(0);
  const webReady = useRef(false);
  const checked = useRef(false);
  const [authChecked, setAuthChecked] = useState(!supabase);
  const [accOpen, setAccOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [scan, setScan] = useState(false);
  const [camera, setCamera] = useState(false);
  const action = useRef<string | null>(null); // Ziel vom Widget, bis die Oberfläche bereit ist
  const web = useRef<{ injectJavaScript: (js: string) => void } | null>(null);

  /** Ruft eine Funktion in der Web-Oberfläche auf. */
  const callWeb = (fn: string, arg: unknown) =>
    web.current?.injectJavaScript(`window.${fn}&&window.${fn}(${JSON.stringify(arg)});true;`);

  useEffect(() => {
    prepareWww()
      .then((d) => setDir(d.uri.endsWith('/') ? d.uri : d.uri + '/'))
      .catch((e) => setError(String(e?.message || e)))
      .finally(() => SplashScreen.hideAsync().catch(() => {}));
  }, []);

  const [auth, setAuth] = useState<{ token: string; uid: string } | null>(null);
  // Bei jedem (Neu-)Laden der Oberfläche den aktuellen Stand aus der Datei mitgeben.
  const injected = useMemo(() => bridgeScript({ ...getState().data }, Platform.OS, auth), [webKey, auth]);

  // Konto: Sitzung beobachten, bei Anmeldung Daten abgleichen.
  useEffect(() => {
    if (!supabase) return;
    let uid: string | null = null;
    const onSession = async (s: Session | null) => {
      setSession(s);
      const next = s?.user.id || null;
      if (next === uid) {
        if (s) callWeb('__mampfToken', s.access_token); // erneuertes Zugangstoken weitergeben
        return;
      }
      uid = next;
      setAuth(s ? { token: s.access_token, uid: s.user.id } : null);
      if (checked.current) setWebKey((k) => k + 1); // Oberfläche mit Konto-Zugang neu laden (Freunde-Challenges)
      if (!next) {
        stopSync();
        return;
      }
      try {
        const changed = await startSync(next);
        if (changed) {
          // Neuere Daten aus dem Konto: Oberfläche mit dem zusammengeführten Stand neu laden.
          setWebKey((k) => k + 1);
        }
      } catch (e) {
        console.warn('Abgleich fehlgeschlagen', e);
      }
    };
    supabase.auth
      .getSession()
      .then(({ data }) => {
        onSession(data.session);
      })
      .finally(() => {
        checked.current = true;
        setAuthChecked(true);
      });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setTimeout(() => onSession(s), 0); // erst nach dem Rückruf: Supabase-Aufrufe darin können sich sonst gegenseitig blockieren
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Anmelde-Link aus der E-Mail (mampf://login?code=…), auch wenn die App dadurch erst startet.
  useEffect(() => {
    let last = '';
    let lastAction = 0;
    const open = async (link?: string | null) => {
      const act = link?.match(/^mampf:\/\/(foto|scan|coach)\b/)?.[1];
      if (act) {
        if (Date.now() - lastAction < 1500) return; // beim Kaltstart kommt der Link doppelt an
        lastAction = Date.now();
        if (webReady.current) callWeb('__mampfOpen', act);
        else action.current = act;
        return;
      }
      if (!link || link === last) return;
      last = link;
      const r = await handleLoginUrl(link).catch(() => ({ ok: false, text: t('Anmelden hat nicht geklappt. Bitte prüfe dein Internet und fordere einen neuen Link an.') }));
      if (!r) return;
      setAccOpen(!r.ok);
      Alert.alert(t(r.ok ? 'Willkommen!' : 'Hoppla'), r.text);
    };
    Linking.getInitialURL().then(open).catch(() => {});
    const sub = Linking.addEventListener('url', (e) => open(e.url));
    return () => sub.remove();
  }, []);

  // Zurück in der App: Tageswechsel, Apple Health und Erinnerungen auffrischen. Gesprochenes an die Oberfläche geben.
  useEffect(() => {
    const active = AppState.addEventListener('change', (s) => {
      // Zugang nach einer Pause sofort erneuern, sonst scheitern Freunde und Sicherung bis zu 30 Sekunden lang
      if (s === 'active') {
        supabase?.auth.startAutoRefresh();
        callWeb('__mampfActive', true);
      } else if (s === 'background') supabase?.auth.stopAutoRefresh();
    });
    const speech = onSpeech((e) => callWeb('__mampfSpeech', e));
    return () => {
      active.remove();
      speech?.remove();
    };
  }, []);

  // Pro-Abo
  const pro = useRef<ProState | null>(null);
  useEffect(() => {
    initPurchases((st) => {
      pro.current = st;
      callWeb('__mampfPro', st);
    });
  }, []);
  useEffect(() => {
    linkUser(session?.user.id || null);
  }, [session?.user.id]);
  const purchase = async (plan: Plan) => {
    const err = await buy(plan);
    if (err) callWeb('__mampfToast', err);
  };

  const accInfo = session ? { email: session.user.email || '' } : null;
  useEffect(() => {
    callWeb('__mampfAccount', accInfo);
  }, [session, webKey]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.t === 'ls') applyChange(m.op, m.k, m.v);
      else if (m.t === 'reload') setWebKey((k) => k + 1); // z. B. nach Sprachwechsel: mit aktuellem Stand neu laden
      else if (m.t === 'scan') setScan(true);
      else if (m.t === 'save') shareFile(m.name, m.data);
      else if (m.t === 'ai')
        appleAiGenerate(m.req)
          .then((r) => callWeb('__mampfAi', { id: m.id, ...JSON.parse(r) }))
          .catch(() => callWeb('__mampfAi', { id: m.id, err: 'error' }));
      else if (m.t === 'native') nativeCall(m.name, m.arg).then((r) => callWeb('__mampfNativeRes', { id: m.id, ...r }));
      else if (m.t === 'camera') setCamera(true);
      else if (m.t === 'account') setAccOpen(true);
      else if (m.t === 'shareText') Share.share({ message: String(m.text || '') }).catch(() => {});
      else if (m.t === 'ready') {
        webReady.current = true;
        callWeb('__mampfAccount', accInfo);
        if (pro.current) callWeb('__mampfPro', pro.current);
        if (action.current) callWeb('__mampfOpen', action.current);
        action.current = null;
      } else if (m.t === 'buy') purchase(m.plan === 'month' || m.plan === 'family' ? m.plan : 'year');
      else if (m.t === 'restore') restore().then((t) => callWeb('__mampfToast', t));
      else if (m.t === 'manage') manageSubscription();
      else if (m.t === 'bar' && typeof m.bg === 'string') setBottom(m.bg);
    } catch {}
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={[styles.root, { backgroundColor: bottom }]}>
      <View style={styles.topFill} pointerEvents="none" />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {error ? (
          <View style={styles.center}>
            <Text style={styles.err}>{t('Mampf konnte nicht starten: {0}', String(error))}</Text>
          </View>
        ) : !dir || !authChecked ? (
          <View style={styles.center}>
            <ActivityIndicator color="#1d1d1b" />
          </View>
        ) : (
          <WebView
            key={webKey}
            ref={web as never}
            style={styles.web}
            originWhitelist={['*']}
            source={{ uri: dir + 'index.html' }}
            allowingReadAccessToURL={dir}
            allowFileAccess
            allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs
            injectedJavaScriptBeforeContentLoaded={injected}
            onMessage={onMessage}
            javaScriptEnabled
            domStorageEnabled
            bounces={false}
            setBuiltInZoomControls={false}
            overScrollMode="never"
            keyboardDisplayRequiresUserAction={false}
            textZoom={100}
            setSupportMultipleWindows={false}
            onShouldStartLoadWithRequest={(req) => {
              if (req.url.startsWith('file://') || req.url === 'about:blank') return true;
              Linking.openURL(req.url).catch(() => {});
              return false;
            }}
          />
        )}
      </SafeAreaView>
      </View>
      <AccountSheet visible={accOpen} session={session} onClose={() => setAccOpen(false)} />
      <PhotoCapture
        visible={camera}
        onResult={(jpeg) => {
          setCamera(false);
          if (jpeg) callWeb('__mampfPhoto', jpeg);
        }}
      />
      <Scanner
        visible={scan}
        onResult={(code) => {
          setScan(false);
          callWeb('__mampfScan', code);
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topFill: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%', backgroundColor: YELLOW },
  safe: { flex: 1 },
  web: { flex: 1, backgroundColor: 'transparent' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  err: { fontSize: 16, color: '#1d1d1b', textAlign: 'center' },
});
