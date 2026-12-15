import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { prepareWww } from './src/www';
import { applyChange, loadData } from './src/storage';
import { bridgeScript } from './src/bridge';
import { Scanner } from './src/Scanner';
import { shareFile } from './src/share';

SplashScreen.preventAutoHideAsync().catch(() => {});

const YELLOW = '#FFCB2E';

export default function App() {
  const [dir, setDir] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved] = useState(() => loadData());
  const [scan, setScan] = useState(false);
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

  const injected = useMemo(() => bridgeScript(saved, Platform.OS), [saved]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.t === 'ls') applyChange(m.op, m.k, m.v);
      else if (m.t === 'scan') setScan(true);
      else if (m.t === 'save') shareFile(m.name, m.data);
    } catch {}
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        {error ? (
          <View style={styles.center}>
            <Text style={styles.err}>Mampf konnte nicht starten: {error}</Text>
          </View>
        ) : !dir ? (
          <View style={styles.center}>
            <ActivityIndicator color="#1d1d1b" />
          </View>
        ) : (
          <WebView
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
  root: { flex: 1, backgroundColor: YELLOW },
  web: { flex: 1, backgroundColor: YELLOW },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  err: { fontSize: 16, color: '#1d1d1b', textAlign: 'center' },
});
